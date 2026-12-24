import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { beforeEach, describe, expect, it } from 'vitest';
import type { PersistedGameState } from '../models/game-state.model';
import {
  DEFAULT_SETTINGS,
  DEFAULT_STATISTICS,
  STORAGE_KEYS,
  StorageService,
} from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    localStorage.clear();
    await Preferences.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('saves and restores a valid game state', async () => {
    const state: PersistedGameState = {
      version: 1,
      tiles: [
        { id: 1, value: 2, row: 0, col: 0 },
        { id: 2, value: 4, row: 1, col: 2 },
      ],
      score: 120,
      moves: 15,
      merges: 8,
      previousSnapshot: {
        tiles: [{ id: 1, value: 2, row: 0, col: 0 }],
        score: 100,
        moves: 14,
        merges: 7,
      },
      freeUndosRemaining: 1,
      isGameOver: false,
      hasReached2048: false,
      updatedAt: 1700000000000,
    };

    await service.saveGameState(state);
    const loaded = await service.loadGameState();
    expect(loaded).toEqual(state);
  });

  it('recovers gracefully from corrupted JSON or invalid tile coordinates', async () => {
    await Preferences.set({ key: STORAGE_KEYS.GAME_STATE, value: '{not-valid-json' });
    expect(await service.loadGameState()).toBeNull();

    // Non-power-of-2 tile value should be rejected and cleared
    await Preferences.set({
      key: STORAGE_KEYS.GAME_STATE,
      value: JSON.stringify({
        version: 1,
        tiles: [{ id: 1, value: 3, row: 0, col: 0 }],
        score: 0,
        moves: 0,
        merges: 0,
        previousSnapshot: null,
        freeUndosRemaining: 1,
        isGameOver: false,
        hasReached2048: false,
        updatedAt: Date.now(),
      }),
    });
    expect(await service.loadGameState()).toBeNull();
    const afterClear = await Preferences.get({ key: STORAGE_KEYS.GAME_STATE });
    expect(afterClear.value).toBeNull();
  });

  it('persists and restores best score, settings, and statistics', async () => {
    expect(await service.loadBestScore()).toBe(0);
    await service.saveBestScore(4096);
    expect(await service.loadBestScore()).toBe(4096);

    expect(await service.loadSettings()).toEqual(DEFAULT_SETTINGS);
    await service.saveSettings({
      soundEnabled: false,
      musicEnabled: true,
      vibrationEnabled: false,
    });
    expect(await service.loadSettings()).toEqual({
      soundEnabled: false,
      musicEnabled: true,
      vibrationEnabled: false,
    });

    expect(await service.loadStatistics()).toEqual(DEFAULT_STATISTICS);
    await service.saveStatistics({
      totalGames: 5,
      highestScore: 4096,
      highestTile: 512,
      totalMerges: 120,
      totalMoves: 300,
      totalPlayTimeSeconds: 900,
    });
    expect((await service.loadStatistics()).highestTile).toBe(512);
  });
});
