import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { GRID_SIZE } from '../engine/game-engine';
import type {
  AppSettings,
  GameSnapshot,
  GameStatistics,
  PersistedGameState,
} from '../models/game-state.model';
import type { PlayerProfile } from '../models/player.model';
import type { Tile } from '../models/tile.model';

export const STORAGE_KEYS = {
  GAME_STATE: 'nb_game_state',
  BEST_SCORE: 'nb_best_score',
  STATISTICS: 'nb_stats',
  SETTINGS: 'nb_settings',
  PROFILE: 'nb_profile',
  AD_META: 'nb_ad_meta',
} as const;

export interface AdMetaState {
  completedGamesSinceLastAd: number;
  lastInterstitialTimestamp: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: false,
  vibrationEnabled: true,
};

export const DEFAULT_STATISTICS: GameStatistics = {
  totalGames: 0,
  highestScore: 0,
  highestTile: 0,
  totalMerges: 0,
  totalMoves: 0,
  totalPlayTimeSeconds: 0,
};

export const DEFAULT_PROFILE: PlayerProfile = {
  displayName: 'Bloom Player',
  avatar: 'lotus',
};

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isPowerOfTwoTile(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 2 && (value & (value - 1)) === 0;
}

function isValidTileArray(raw: unknown): raw is Tile[] {
  if (!Array.isArray(raw) || raw.length > GRID_SIZE * GRID_SIZE) {
    return false;
  }

  const seenCoords = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      return false;
    }
    const tile = item as Partial<Tile>;
    if (
      typeof tile.id !== 'number' ||
      !Number.isInteger(tile.id) ||
      tile.id <= 0 ||
      !isPowerOfTwoTile(tile.value) ||
      !isNonNegativeInt(tile.row) ||
      tile.row >= GRID_SIZE ||
      !isNonNegativeInt(tile.col) ||
      tile.col >= GRID_SIZE
    ) {
      return false;
    }
    const key = `${tile.row},${tile.col}`;
    if (seenCoords.has(key)) {
      return false;
    }
    seenCoords.add(key);
  }
  return true;
}

function isValidSnapshot(raw: unknown): raw is GameSnapshot {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const snap = raw as Partial<GameSnapshot>;
  return (
    isValidTileArray(snap.tiles) &&
    isNonNegativeInt(snap.score) &&
    isNonNegativeInt(snap.moves) &&
    isNonNegativeInt(snap.merges)
  );
}

export function isValidPersistedGameState(raw: unknown): raw is PersistedGameState {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const state = raw as Partial<PersistedGameState>;
  if (
    state.version !== 1 ||
    !isValidTileArray(state.tiles) ||
    !isNonNegativeInt(state.score) ||
    !isNonNegativeInt(state.moves) ||
    !isNonNegativeInt(state.merges) ||
    !isNonNegativeInt(state.freeUndosRemaining) ||
    typeof state.isGameOver !== 'boolean' ||
    typeof state.hasReached2048 !== 'boolean' ||
    typeof state.updatedAt !== 'number'
  ) {
    return false;
  }

  if (state.previousSnapshot !== null && !isValidSnapshot(state.previousSnapshot)) {
    return false;
  }

  return true;
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  async saveGameState(state: PersistedGameState): Promise<void> {
    await this.writeJson(STORAGE_KEYS.GAME_STATE, state);
  }

  async loadGameState(): Promise<PersistedGameState | null> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.GAME_STATE);
    if (parsed === null) {
      return null;
    }
    if (!isValidPersistedGameState(parsed)) {
      console.warn('Corrupted saved game state detected; clearing stored game.');
      await this.removeKey(STORAGE_KEYS.GAME_STATE);
      return null;
    }
    return parsed;
  }

  async clearGameState(): Promise<void> {
    await this.removeKey(STORAGE_KEYS.GAME_STATE);
  }

  async saveBestScore(bestScore: number): Promise<void> {
    if (!isNonNegativeInt(bestScore)) {
      return;
    }
    await this.writeJson(STORAGE_KEYS.BEST_SCORE, bestScore);
  }

  async loadBestScore(): Promise<number> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.BEST_SCORE);
    if (isNonNegativeInt(parsed)) {
      return parsed;
    }
    return 0;
  }

  async saveStatistics(stats: GameStatistics): Promise<void> {
    await this.writeJson(STORAGE_KEYS.STATISTICS, stats);
  }

  async loadStatistics(): Promise<GameStatistics> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.STATISTICS);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_STATISTICS };
    }
    const candidate = parsed as Partial<GameStatistics>;
    if (
      !isNonNegativeInt(candidate.totalGames) ||
      !isNonNegativeInt(candidate.highestScore) ||
      !isNonNegativeInt(candidate.highestTile) ||
      !isNonNegativeInt(candidate.totalMerges) ||
      !isNonNegativeInt(candidate.totalMoves) ||
      !isNonNegativeInt(candidate.totalPlayTimeSeconds)
    ) {
      await this.removeKey(STORAGE_KEYS.STATISTICS);
      return { ...DEFAULT_STATISTICS };
    }
    return candidate as GameStatistics;
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await this.writeJson(STORAGE_KEYS.SETTINGS, settings);
  }

  async loadSettings(): Promise<AppSettings> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.SETTINGS);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_SETTINGS };
    }
    const candidate = parsed as Partial<AppSettings>;
    if (
      typeof candidate.soundEnabled !== 'boolean' ||
      typeof candidate.musicEnabled !== 'boolean' ||
      typeof candidate.vibrationEnabled !== 'boolean'
    ) {
      await this.removeKey(STORAGE_KEYS.SETTINGS);
      return { ...DEFAULT_SETTINGS };
    }
    return candidate as AppSettings;
  }

  async saveProfile(profile: PlayerProfile): Promise<void> {
    await this.writeJson(STORAGE_KEYS.PROFILE, profile);
  }

  async loadProfile(): Promise<PlayerProfile> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.PROFILE);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PROFILE };
    }
    const candidate = parsed as Partial<PlayerProfile>;
    if (typeof candidate.displayName !== 'string' || typeof candidate.avatar !== 'string') {
      return { ...DEFAULT_PROFILE };
    }
    return {
      id: typeof candidate.id === 'string' ? candidate.id : undefined,
      displayName: candidate.displayName.trim() || DEFAULT_PROFILE.displayName,
      avatar: candidate.avatar || DEFAULT_PROFILE.avatar,
    };
  }

  async saveAdMeta(meta: AdMetaState): Promise<void> {
    await this.writeJson(STORAGE_KEYS.AD_META, meta);
  }

  async loadAdMeta(): Promise<AdMetaState> {
    const parsed = await this.readJson<unknown>(STORAGE_KEYS.AD_META);
    if (!parsed || typeof parsed !== 'object') {
      return { completedGamesSinceLastAd: 0, lastInterstitialTimestamp: 0 };
    }
    const candidate = parsed as Partial<AdMetaState>;
    return {
      completedGamesSinceLastAd: isNonNegativeInt(candidate.completedGamesSinceLastAd)
        ? candidate.completedGamesSinceLastAd
        : 0,
      lastInterstitialTimestamp:
        typeof candidate.lastInterstitialTimestamp === 'number' &&
        candidate.lastInterstitialTimestamp >= 0
          ? candidate.lastInterstitialTimestamp
          : 0,
    };
  }

  private async readJson<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key });
      if (!value) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      console.warn(`Failed to read storage key "${key}":`, error);
      await this.removeKey(key);
      return null;
    }
  }

  private async writeJson(key: string, data: unknown): Promise<void> {
    try {
      await Preferences.set({ key, value: JSON.stringify(data) });
    } catch (error) {
      console.warn(`Failed to persist storage key "${key}":`, error);
    }
  }

  private async removeKey(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.warn(`Failed to remove storage key "${key}":`, error);
    }
  }
}
