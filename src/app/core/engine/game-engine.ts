import type { Direction, GridMatrix, MoveResult, Tile } from '../models/tile.model';

export const GRID_SIZE = 4;

export type Rng = () => number;

/** Creates an empty 4x4 matrix filled with 0. */
export function createEmptyMatrix(): GridMatrix {
  return Array.from({ length: GRID_SIZE }, () => Array<number>(GRID_SIZE).fill(0));
}

/** Converts a tile array into a 4x4 numeric matrix. */
export function tilesToMatrix(tiles: readonly Tile[]): GridMatrix {
  const matrix = createEmptyMatrix();
  for (const tile of tiles) {
    if (tile.row >= 0 && tile.row < GRID_SIZE && tile.col >= 0 && tile.col < GRID_SIZE) {
      matrix[tile.row][tile.col] = tile.value;
    }
  }
  return matrix;
}

/** Converts a 4x4 numeric matrix into positioned tiles with fresh IDs. */
export function matrixToTiles(
  matrix: GridMatrix,
  startId = 1,
): { tiles: Tile[]; nextId: number } {
  const tiles: Tile[] = [];
  let nextId = startId;

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const value = matrix[row]?.[col] ?? 0;
      if (value > 0) {
        tiles.push({
          id: nextId++,
          value,
          row,
          col,
        });
      }
    }
  }

  return { tiles, nextId };
}

/** Returns clean deep-cloned tiles without transient animation metadata. */
export function cloneTiles(tiles: readonly Tile[]): Tile[] {
  return tiles.map((tile) => ({
    id: tile.id,
    value: tile.value,
    row: tile.row,
    col: tile.col,
  }));
}

/** Lists all unoccupied coordinates on the 4x4 board. */
export function getEmptyCells(tiles: readonly Tile[]): Array<{ row: number; col: number }> {
  const occupied = new Set<string>();
  for (const tile of tiles) {
    occupied.add(`${tile.row},${tile.col}`);
  }

  const empty: Array<{ row: number; col: number }> = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!occupied.has(`${row},${col}`)) {
        empty.push({ row, col });
      }
    }
  }
  return empty;
}

/** Spawns a random tile (90% chance of 2, 10% chance of 4) in an empty cell. */
export function spawnRandomTile(
  tiles: readonly Tile[],
  nextId: number,
  rng: Rng = Math.random,
): { tiles: Tile[]; spawnedTile: Tile | null; nextId: number } {
  const emptyCells = getEmptyCells(tiles);
  if (emptyCells.length === 0) {
    return { tiles: [...tiles], spawnedTile: null, nextId };
  }

  const cellIndex = Math.min(emptyCells.length - 1, Math.floor(rng() * emptyCells.length));
  const cell = emptyCells[cellIndex];
  const value = rng() < 0.9 ? 2 : 4;

  const spawnedTile: Tile = {
    id: nextId,
    value,
    row: cell.row,
    col: cell.col,
    isNew: true,
  };

  return {
    tiles: [...tiles, spawnedTile],
    spawnedTile,
    nextId: nextId + 1,
  };
}

/** Creates a fresh 4x4 board with exactly two starting tiles. */
export function createInitialBoard(rng: Rng = Math.random): { tiles: Tile[]; nextId: number } {
  const first = spawnRandomTile([], 1, rng);
  const second = spawnRandomTile(first.tiles, first.nextId, rng);
  return {
    tiles: second.tiles,
    nextId: second.nextId,
  };
}

/** Returns the maximum tile value on the board (0 if empty). */
export function getHighestTile(tiles: readonly Tile[]): number {
  let highest = 0;
  for (const tile of tiles) {
    if (tile.value > highest) {
      highest = tile.value;
    }
  }
  return highest;
}

/** Returns true if at least one empty cell or valid adjacent merge exists. */
export function canMove(tiles: readonly Tile[]): boolean {
  if (tiles.length < GRID_SIZE * GRID_SIZE) {
    return true;
  }

  const matrix = tilesToMatrix(tiles);
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const value = matrix[row][col];
      if (value === 0) {
        return true;
      }
      if (col + 1 < GRID_SIZE && matrix[row][col + 1] === value) {
        return true;
      }
      if (row + 1 < GRID_SIZE && matrix[row + 1][col] === value) {
        return true;
      }
    }
  }

  return false;
}

/** Returns true when no further moves are possible. */
export function isGameOver(tiles: readonly Tile[]): boolean {
  return !canMove(tiles);
}

/**
 * Slides and merges tiles in the requested direction.
 * Prevents double-merging in a single move and spawns one random tile only if the board changed.
 */
export function moveTiles(
  tiles: readonly Tile[],
  direction: Direction,
  nextId: number,
  rng: Rng = Math.random,
): { result: MoveResult; nextId: number } {
  const isHorizontal = direction === 'left' || direction === 'right';
  const isReverse = direction === 'right' || direction === 'down';

  let moved = false;
  let scoreDelta = 0;
  let mergeCount = 0;
  let currentNextId = nextId;
  const nextTiles: Tile[] = [];

  for (let lineIndex = 0; lineIndex < GRID_SIZE; lineIndex++) {
    const lineTiles = tiles
      .filter((tile) => (isHorizontal ? tile.row === lineIndex : tile.col === lineIndex))
      .sort((a, b) => {
        const coordA = isHorizontal ? a.col : a.row;
        const coordB = isHorizontal ? b.col : b.row;
        return isReverse ? coordB - coordA : coordA - coordB;
      });

    let targetStep = 0;
    let i = 0;

    while (i < lineTiles.length) {
      const current = lineTiles[i];
      const next = lineTiles[i + 1];
      const targetCoord = isReverse ? GRID_SIZE - 1 - targetStep : targetStep;
      const targetRow = isHorizontal ? lineIndex : targetCoord;
      const targetCol = isHorizontal ? targetCoord : lineIndex;

      if (next && current.value === next.value) {
        const mergedValue = current.value * 2;
        scoreDelta += mergedValue;
        mergeCount += 1;
        moved = true;

        nextTiles.push({
          id: currentNextId++,
          value: mergedValue,
          row: targetRow,
          col: targetCol,
          previousRow: next.row,
          previousCol: next.col,
          isMerged: true,
          mergedFrom: [current.id, next.id],
        });

        i += 2;
      } else {
        if (current.row !== targetRow || current.col !== targetCol) {
          moved = true;
        }

        nextTiles.push({
          id: current.id,
          value: current.value,
          row: targetRow,
          col: targetCol,
          previousRow: current.row,
          previousCol: current.col,
          isNew: false,
          isMerged: false,
        });

        i += 1;
      }

      targetStep += 1;
    }
  }

  if (!moved) {
    return {
      result: {
        tiles: cloneTiles(tiles),
        moved: false,
        scoreDelta: 0,
        mergeCount: 0,
        highestTile: getHighestTile(tiles),
        isGameOver: isGameOver(tiles),
        spawnedTile: null,
      },
      nextId,
    };
  }

  const spawned = spawnRandomTile(nextTiles, currentNextId, rng);
  const finalTiles = spawned.tiles;

  return {
    result: {
      tiles: finalTiles,
      moved: true,
      scoreDelta,
      mergeCount,
      highestTile: getHighestTile(finalTiles),
      isGameOver: isGameOver(finalTiles),
      spawnedTile: spawned.spawnedTile,
    },
    nextId: spawned.nextId,
  };
}
