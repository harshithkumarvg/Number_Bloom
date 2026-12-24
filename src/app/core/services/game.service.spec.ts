import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { matrixToTiles } from '../engine/game-engine';
import { AdsService } from './ads.service';
import { GameService } from './game.service';
import { ScoreService } from './score.service';
import { StorageService } from './storage.service';

describe('GameService', () => {
  let service: GameService;
  let scoreService: ScoreService;
  let storageService: StorageService;
  let adsServiceMock: {
    initialize: ReturnType<typeof vi.fn>;
    recordCompletedGame: ReturnType<typeof vi.fn>;
    showRewardedAd: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    localStorage.clear();
    await Preferences.clear();

    adsServiceMock = {
      initialize: vi.fn().mockResolvedValue(undefined),
      recordCompletedGame: vi.fn().mockResolvedValue(undefined),
      showRewardedAd: vi.fn().mockResolvedValue({ rewarded: true }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: AdsService, useValue: adsServiceMock }],
    });

    service = TestBed.inject(GameService);
    scoreService = TestBed.inject(ScoreService);
    storageService = TestBed.inject(StorageService);
  });

  it('initializes with 2 tiles when no saved game exists', async () => {
    await service.init();
    expect(service.tiles().length).toBe(2);
    expect(service.score()).toBe(0);
    expect(service.isGameOver()).toBe(false);
    expect(service.canUndoFree()).toBe(false);
  });

  it('updates board, score, best score, and allows one-step free undo', async () => {
    const setup = matrixToTiles([
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    await storageService.saveGameState({
      version: 1,
      tiles: setup.tiles,
      score: 0,
      moves: 0,
      merges: 0,
      previousSnapshot: null,
      freeUndosRemaining: 1,
      isGameOver: false,
      hasReached2048: false,
      updatedAt: Date.now(),
    });

    await service.init();
    const moved = await service.move('left');
    expect(moved).toBe(true);
    expect(service.score()).toBe(4);
    expect(service.bestScore()).toBe(4);
    expect(service.moves()).toBe(1);
    expect(service.canUndoFree()).toBe(true);

    const undone = await service.undo();
    expect(undone).toBe(true);
    expect(service.score()).toBe(0);
    expect(service.moves()).toBe(0);
    expect(service.freeUndosRemaining()).toBe(0);

    // Second consecutive undo without new move is rejected
    expect(await service.undo()).toBe(false);
  });

  it('requires earned reward before granting extra undo or second chance', async () => {
    const setup = matrixToTiles([
      [4, 4, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    await storageService.saveGameState({
      version: 1,
      tiles: setup.tiles,
      score: 16,
      moves: 4,
      merges: 2,
      previousSnapshot: null,
      freeUndosRemaining: 0,
      isGameOver: false,
      hasReached2048: false,
      updatedAt: Date.now(),
    });

    await service.init();
    await service.move('left');
    expect(service.score()).toBe(24);
    expect(service.canUndoFree()).toBe(false);
    expect(service.canUndoWithAd()).toBe(true);

    // Denied reward does not restore snapshot
    adsServiceMock.showRewardedAd.mockResolvedValueOnce({
      rewarded: false,
      error: 'Closed early',
    });
    const failedReward = await service.undoWithRewardedAd();
    expect(failedReward.success).toBe(false);
    expect(service.score()).toBe(24);

    // Earned reward restores snapshot
    adsServiceMock.showRewardedAd.mockResolvedValueOnce({ rewarded: true });
    const grantedReward = await service.undoWithRewardedAd();
    expect(grantedReward.success).toBe(true);
    expect(service.score()).toBe(16);
    expect(service.moves()).toBe(4);
  });

  it('restarts game while preserving best score and total statistics', async () => {
    await service.init();
    await scoreService.setCurrentScore(512, true);
    await service.startNewGame(false);

    expect(service.tiles().length).toBe(2);
    expect(service.score()).toBe(0);
    expect(service.bestScore()).toBe(512);
    expect(scoreService.statistics().totalGames).toBeGreaterThanOrEqual(2);
  });
});
