export type Direction = 'left' | 'right' | 'up' | 'down';

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  previousRow?: number;
  previousCol?: number;
  isNew?: boolean;
  isMerged?: boolean;
  mergedFrom?: [number, number];
}

export type GridMatrix = number[][];

export interface MoveResult {
  tiles: Tile[];
  moved: boolean;
  scoreDelta: number;
  mergeCount: number;
  highestTile: number;
  isGameOver: boolean;
  spawnedTile: Tile | null;
}
