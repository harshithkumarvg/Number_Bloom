import { Injectable, inject, signal } from '@angular/core';
import type { GameStatistics } from '../models/game-state.model';
import { DEFAULT_STATISTICS, StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class ScoreService {
  private readonly storage = inject(StorageService);
  private initialized = false;

  private readonly currentScoreSignal = signal<number>(0);
  private readonly bestScoreSignal = signal<number>(0);
  private readonly isNewRecordSignal = signal<boolean>(false);
  private readonly statisticsSignal = signal<GameStatistics>({ ...DEFAULT_STATISTICS });

  readonly currentScore = this.currentScoreSignal.asReadonly();
  readonly bestScore = this.bestScoreSignal.asReadonly();
  readonly isNewRecord = this.isNewRecordSignal.asReadonly();
  readonly statistics = this.statisticsSignal.asReadonly();

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    const [bestScore, stats] = await Promise.all([
      this.storage.loadBestScore(),
      this.storage.loadStatistics(),
    ]);
    const reconciledBest = Math.max(bestScore, stats.highestScore);
    this.bestScoreSignal.set(reconciledBest);
    this.statisticsSignal.set({ ...stats, highestScore: reconciledBest });
    this.initialized = true;
  }

  async setCurrentScore(score: number, recordBeatFlag = false): Promise<boolean> {
    this.currentScoreSignal.set(score);
    let brokeRecord = false;

    if (score > this.bestScoreSignal()) {
      this.bestScoreSignal.set(score);
      await this.storage.saveBestScore(score);
      if (recordBeatFlag) {
        brokeRecord = !this.isNewRecordSignal();
        this.isNewRecordSignal.set(true);
      }
    }
    return brokeRecord;
  }

  resetNewRecordFlag(): void {
    this.isNewRecordSignal.set(false);
  }

  async recordGameStart(): Promise<void> {
    this.isNewRecordSignal.set(false);
    this.currentScoreSignal.set(0);
    const current = this.statisticsSignal();
    const updated: GameStatistics = {
      ...current,
      totalGames: current.totalGames + 1,
    };
    this.statisticsSignal.set(updated);
    await this.storage.saveStatistics(updated);
  }

  async recordMove(mergeCount: number, highestTile: number, newScore: number): Promise<boolean> {
    const brokeRecord = await this.setCurrentScore(newScore, true);
    const current = this.statisticsSignal();
    const updated: GameStatistics = {
      ...current,
      highestScore: Math.max(current.highestScore, this.bestScoreSignal(), newScore),
      highestTile: Math.max(current.highestTile, highestTile),
      totalMerges: current.totalMerges + mergeCount,
      totalMoves: current.totalMoves + 1,
    };
    this.statisticsSignal.set(updated);
    await this.storage.saveStatistics(updated);
    return brokeRecord;
  }

  async recordPlayTime(seconds: number): Promise<void> {
    if (seconds <= 0) {
      return;
    }
    const current = this.statisticsSignal();
    const updated: GameStatistics = {
      ...current,
      totalPlayTimeSeconds: current.totalPlayTimeSeconds + Math.round(seconds),
    };
    this.statisticsSignal.set(updated);
    await this.storage.saveStatistics(updated);
  }

  async resetStatistics(): Promise<void> {
    const reset: GameStatistics = {
      ...DEFAULT_STATISTICS,
      highestScore: this.bestScoreSignal(),
    };
    this.statisticsSignal.set(reset);
    await this.storage.saveStatistics(reset);
  }
}
