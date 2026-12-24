import type { Tile } from './tile.model';

export interface GameSnapshot {
  tiles: Tile[];
  score: number;
  moves: number;
  merges: number;
}

export interface PersistedGameState {
  version: number;
  tiles: Tile[];
  score: number;
  moves: number;
  merges: number;
  previousSnapshot: GameSnapshot | null;
  freeUndosRemaining: number;
  isGameOver: boolean;
  hasReached2048: boolean;
  updatedAt: number;
}

export interface GameStatistics {
  totalGames: number;
  highestScore: number;
  highestTile: number;
  totalMerges: number;
  totalMoves: number;
  totalPlayTimeSeconds: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
}

export type ConsentStatus = 'UNKNOWN' | 'REQUIRED' | 'NOT_REQUIRED' | 'OBTAINED';

export interface ConsentState {
  status: ConsentStatus;
  canRequestAds: boolean;
  isPrivacyOptionsRequired: boolean;
}
