import { Injectable, computed, inject, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  cloneTiles,
  createInitialBoard,
  getHighestTile,
  moveTiles,
} from '../engine/game-engine';
import type { GameSnapshot, PersistedGameState } from '../models/game-state.model';
import type { Direction, Tile } from '../models/tile.model';
import { AdsService } from './ads.service';
import { AudioService } from './audio.service';
import { ScoreService } from './score.service';
import { SettingsService } from './settings.service';
import { StorageService } from './storage.service';

export interface GameViewState {
  tiles: Tile[];
  score: number;
  bestScore: number;
  highestTile: number;
  moves: number;
  merges: number;
  isGameOver: boolean;
  isNewRecord: boolean;
  isPaused: boolean;
  freeUndosRemaining: number;
  canUndoFree: boolean;
  canUndoWithAd: boolean;
}

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsService);
  private readonly scoreService = inject(ScoreService);
  private readonly audio = inject(AudioService);
  private readonly ads = inject(AdsService);

  private readonly tilesSignal = signal<Tile[]>([]);
  private readonly movesSignal = signal<number>(0);
  private readonly mergesSignal = signal<number>(0);
  private readonly isGameOverSignal = signal<boolean>(false);
  private readonly isPausedSignal = signal<boolean>(false);
  private readonly freeUndosRemainingSignal = signal<number>(1);
  private readonly snapshotSignal = signal<GameSnapshot | null>(null);
  private readonly lastScoreDeltaSignal = signal<number>(0);
  private readonly hasReached2048Signal = signal<boolean>(false);
  private readonly initializedSignal = signal<boolean>(false);

  private nextTileId = 1;
  private initPromise: Promise<void> | null = null;
  private sessionStartMs: number | null = null;

  private readonly stateSubject = new BehaviorSubject<GameViewState>({
    tiles: [],
    score: 0,
    bestScore: 0,
    highestTile: 0,
    moves: 0,
    merges: 0,
    isGameOver: false,
    isNewRecord: false,
    isPaused: false,
    freeUndosRemaining: 1,
    canUndoFree: false,
    canUndoWithAd: false,
  });

  readonly state$ = this.stateSubject.asObservable();
  readonly tiles = this.tilesSignal.asReadonly();
  readonly score = this.scoreService.currentScore;
  readonly bestScore = this.scoreService.bestScore;
  readonly isNewRecord = this.scoreService.isNewRecord;
  readonly moves = this.movesSignal.asReadonly();
  readonly merges = this.mergesSignal.asReadonly();
  readonly isGameOver = this.isGameOverSignal.asReadonly();
  readonly isPaused = this.isPausedSignal.asReadonly();
  readonly freeUndosRemaining = this.freeUndosRemainingSignal.asReadonly();
  readonly lastScoreDelta = this.lastScoreDeltaSignal.asReadonly();
  readonly isInitialized = this.initializedSignal.asReadonly();

  readonly highestTile = computed(() => getHighestTile(this.tilesSignal()));
  readonly hasSnapshot = computed(() => this.snapshotSignal() !== null);
  readonly canUndoFree = computed(
    () => this.hasSnapshot() && this.freeUndosRemainingSignal() > 0 && !this.isGameOverSignal(),
  );
  readonly canUndoWithAd = computed(
    () => this.hasSnapshot() && (!this.canUndoFree() || this.isGameOverSignal()),
  );
  readonly hasActiveGame = computed(
    () => this.tilesSignal().length > 0 && this.movesSignal() > 0 && !this.isGameOverSignal(),
  );

  async init(): Promise<void> {
    if (this.initializedSignal()) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.performInit().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async performInit(): Promise<void> {
    await this.settings.init();
    await this.scoreService.init();
    void this.ads.initialize();

    const saved = await this.storage.loadGameState();
    if (saved && saved.tiles.length > 0) {
      this.restoreFromSaved(saved);
    } else {
      await this.startNewGame(false);
    }

    this.initializedSignal.set(true);
    this.emitState();
  }

  async startNewGame(playSound = true): Promise<void> {
    await this.flushPlayTime();
    const { tiles, nextId } = createInitialBoard();
    this.nextTileId = nextId;
    this.tilesSignal.set(tiles);
    this.movesSignal.set(0);
    this.mergesSignal.set(0);
    this.isGameOverSignal.set(false);
    this.isPausedSignal.set(false);
    this.freeUndosRemainingSignal.set(1);
    this.snapshotSignal.set(null);
    this.lastScoreDeltaSignal.set(0);
    this.hasReached2048Signal.set(false);

    await this.scoreService.recordGameStart();
    await this.persistState();
    this.beginSessionTimer();
    this.emitState();

    if (playSound) {
      this.audio.playClick();
    }
  }

  async move(direction: Direction): Promise<boolean> {
    if (this.isPausedSignal() || this.isGameOverSignal()) {
      return false;
    }

    if (this.sessionStartMs === null) {
      this.beginSessionTimer();
    }

    const previousSnapshot: GameSnapshot = {
      tiles: cloneTiles(this.tilesSignal()),
      score: this.score(),
      moves: this.movesSignal(),
      merges: this.mergesSignal(),
    };

    const { result, nextId } = moveTiles(this.tilesSignal(), direction, this.nextTileId);
    if (!result.moved) {
      return false;
    }

    this.nextTileId = nextId;
    const newScore = previousSnapshot.score + result.scoreDelta;

    this.snapshotSignal.set(previousSnapshot);
    this.tilesSignal.set(result.tiles);
    this.movesSignal.set(previousSnapshot.moves + 1);
    this.mergesSignal.set(previousSnapshot.merges + result.mergeCount);
    this.lastScoreDeltaSignal.set(result.scoreDelta);
    this.isGameOverSignal.set(result.isGameOver);

    if (result.highestTile >= 2048 && !this.hasReached2048Signal()) {
      this.hasReached2048Signal.set(true);
    }

    const brokeRecord = await this.scoreService.recordMove(
      result.mergeCount,
      result.highestTile,
      newScore,
    );

    if (brokeRecord) {
      this.audio.playNewRecord();
      void this.audio.hapticNewRecord();
    } else if (result.mergeCount > 0) {
      const maxMergedVal = result.tiles
        .filter((t) => t.isMerged)
        .reduce((max, t) => Math.max(max, t.value), 4);
      this.audio.playMerge(maxMergedVal);
      void this.audio.hapticMerge();
    } else {
      this.audio.playMove();
      void this.audio.hapticMove();
    }

    if (result.isGameOver) {
      this.audio.playGameOver();
      await this.flushPlayTime();
      await this.ads.recordCompletedGame();
    }

    await this.persistState();
    this.emitState();
    return true;
  }

  async undo(): Promise<boolean> {
    const snapshot = this.snapshotSignal();
    if (!snapshot || this.freeUndosRemainingSignal() <= 0 || this.isGameOverSignal()) {
      return false;
    }

    this.applySnapshot(snapshot);
    this.freeUndosRemainingSignal.update((count) => Math.max(0, count - 1));
    await this.scoreService.setCurrentScore(snapshot.score, false);
    await this.persistState();
    this.audio.playClick();
    this.emitState();
    return true;
  }

  async undoWithRewardedAd(): Promise<{ success: boolean; error?: string }> {
    const snapshot = this.snapshotSignal();
    if (!snapshot) {
      return { success: false, error: 'No previous move available to undo.' };
    }

    const adResult = await this.ads.showRewardedAd();
    if (!adResult.rewarded) {
      return { success: false, error: adResult.error ?? 'Reward was not earned.' };
    }

    this.applySnapshot(snapshot);
    this.isGameOverSignal.set(false);
    this.isPausedSignal.set(false);
    this.beginSessionTimer();
    await this.scoreService.setCurrentScore(snapshot.score, false);
    await this.persistState();
    this.audio.playReward();
    this.emitState();
    return { success: true };
  }

  pause(): void {
    this.isPausedSignal.set(true);
    void this.flushPlayTime();
    this.emitState();
  }

  resume(): void {
    if (!this.isGameOverSignal()) {
      this.isPausedSignal.set(false);
      this.beginSessionTimer();
      this.emitState();
    }
  }

  beginSessionTimer(): void {
    if (this.sessionStartMs === null && !this.isGameOverSignal() && !this.isPausedSignal()) {
      this.sessionStartMs = Date.now();
    }
  }

  async flushPlayTime(): Promise<void> {
    if (this.sessionStartMs === null) {
      return;
    }
    const elapsedSeconds = Math.floor((Date.now() - this.sessionStartMs) / 1000);
    this.sessionStartMs = null;
    if (elapsedSeconds > 0) {
      await this.scoreService.recordPlayTime(elapsedSeconds);
    }
  }

  private applySnapshot(snapshot: GameSnapshot): void {
    const restoredTiles = cloneTiles(snapshot.tiles);
    const maxTileId = restoredTiles.reduce((max, t) => Math.max(max, t.id), 0);
    const maxSnapId = snapshot.tiles.reduce((max, t) => Math.max(max, t.id), 0);
    this.nextTileId = Math.max(this.nextTileId, maxTileId + 1, maxSnapId + 1);

    this.tilesSignal.set(restoredTiles);
    this.movesSignal.set(snapshot.moves);
    this.mergesSignal.set(snapshot.merges);
    this.lastScoreDeltaSignal.set(0);
    this.snapshotSignal.set(null);
  }

  private restoreFromSaved(saved: PersistedGameState): void {
    const restoredTiles = cloneTiles(saved.tiles);
    const maxTileId = restoredTiles.reduce((max, t) => Math.max(max, t.id), 0);
    const maxSnapId = saved.previousSnapshot
      ? saved.previousSnapshot.tiles.reduce((max, t) => Math.max(max, t.id), 0)
      : 0;
    this.nextTileId = Math.max(maxTileId, maxSnapId) + 1;

    this.tilesSignal.set(restoredTiles);
    this.movesSignal.set(saved.moves);
    this.mergesSignal.set(saved.merges);
    this.freeUndosRemainingSignal.set(saved.freeUndosRemaining);
    this.isGameOverSignal.set(saved.isGameOver);
    this.hasReached2048Signal.set(saved.hasReached2048);
    this.snapshotSignal.set(
      saved.previousSnapshot
        ? {
            tiles: cloneTiles(saved.previousSnapshot.tiles),
            score: saved.previousSnapshot.score,
            moves: saved.previousSnapshot.moves,
            merges: saved.previousSnapshot.merges,
          }
        : null,
    );
    this.lastScoreDeltaSignal.set(0);
    void this.scoreService.setCurrentScore(saved.score, false);
  }

  private async persistState(): Promise<void> {
    const snap = this.snapshotSignal();
    const state: PersistedGameState = {
      version: 1,
      tiles: cloneTiles(this.tilesSignal()),
      score: this.score(),
      moves: this.movesSignal(),
      merges: this.mergesSignal(),
      previousSnapshot: snap
        ? {
            tiles: cloneTiles(snap.tiles),
            score: snap.score,
            moves: snap.moves,
            merges: snap.merges,
          }
        : null,
      freeUndosRemaining: this.freeUndosRemainingSignal(),
      isGameOver: this.isGameOverSignal(),
      hasReached2048: this.hasReached2048Signal(),
      updatedAt: Date.now(),
    };
    await this.storage.saveGameState(state);
  }

  private emitState(): void {
    this.stateSubject.next({
      tiles: this.tilesSignal(),
      score: this.score(),
      bestScore: this.bestScore(),
      highestTile: this.highestTile(),
      moves: this.movesSignal(),
      merges: this.mergesSignal(),
      isGameOver: this.isGameOverSignal(),
      isNewRecord: this.isNewRecord(),
      isPaused: this.isPausedSignal(),
      freeUndosRemaining: this.freeUndosRemainingSignal(),
      canUndoFree: this.canUndoFree(),
      canUndoWithAd: this.canUndoWithAd(),
    });
  }
}
