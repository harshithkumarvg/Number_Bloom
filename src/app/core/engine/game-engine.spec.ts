import { describe, expect, it } from 'vitest';
import type { GridMatrix } from '../models/tile.model';
import {
  canMove,
  createInitialBoard,
  isGameOver,
  matrixToTiles,
  moveTiles,
  spawnRandomTile,
  tilesToMatrix,
} from './game-engine';

const constantRng = (value: number) => () => value;

describe('GameEngine', () => {
  it('creates an initial board with 2 distinct tiles of value 2 or 4', () => {
    const { tiles, nextId } = createInitialBoard(constantRng(0.1));
    expect(tiles.length).toBe(2);
    expect(nextId).toBe(3);

    const coords = new Set(tiles.map((t) => `${t.row},${t.col}`));
    expect(coords.size).toBe(2);
    for (const tile of tiles) {
      expect([2, 4]).toContain(tile.value);
      expect(tile.row).toBeGreaterThanOrEqual(0);
      expect(tile.row).toBeLessThan(4);
      expect(tile.col).toBeGreaterThanOrEqual(0);
      expect(tile.col).toBeLessThan(4);
    }
  });

  it('spawns 2 with 90% threshold and 4 with 10% threshold', () => {
    const spawnTwo = spawnRandomTile([], 1, constantRng(0.89));
    expect(spawnTwo.spawnedTile?.value).toBe(2);

    const spawnFour = spawnRandomTile([], 1, constantRng(0.95));
    expect(spawnFour.spawnedTile?.value).toBe(4);
  });

  it('handles full board gracefully when spawning a tile', () => {
    const fullMatrix: GridMatrix = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    const { tiles, nextId } = matrixToTiles(fullMatrix);
    const res = spawnRandomTile(tiles, nextId);
    expect(res.spawnedTile).toBeNull();
    expect(res.tiles.length).toBe(16);
  });

  it('slides and merges tiles left, right, up, and down with accurate scores', () => {
    const { tiles, nextId } = matrixToTiles([
      [2, 0, 2, 0],
      [0, 4, 0, 4],
      [16, 16, 0, 0],
      [0, 0, 0, 0],
    ]);

    const leftMove = moveTiles(tiles, 'left', nextId, constantRng(0));
    expect(leftMove.result.moved).toBe(true);
    expect(leftMove.result.scoreDelta).toBe(4 + 8 + 32);
    expect(leftMove.result.mergeCount).toBe(3);
    expect(leftMove.result.spawnedTile).not.toBeNull();

    const withoutSpawn = leftMove.result.tiles.filter(
      (t) => t.id !== leftMove.result.spawnedTile?.id,
    );
    expect(tilesToMatrix(withoutSpawn)).toEqual([
      [4, 0, 0, 0],
      [8, 0, 0, 0],
      [32, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const rightSetup = matrixToTiles([
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    const rightMove = moveTiles(rightSetup.tiles, 'right', rightSetup.nextId, constantRng(0.5));
    const rightBoard = tilesToMatrix(
      rightMove.result.tiles.filter((t) => t.id !== rightMove.result.spawnedTile?.id),
    );
    expect(rightBoard[0]).toEqual([0, 0, 0, 4]);

    const upSetup = matrixToTiles([
      [0, 0, 0, 0],
      [8, 0, 0, 0],
      [8, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    const upMove = moveTiles(upSetup.tiles, 'up', upSetup.nextId, constantRng(0.5));
    const upBoard = tilesToMatrix(
      upMove.result.tiles.filter((t) => t.id !== upMove.result.spawnedTile?.id),
    );
    expect(upBoard[0][0]).toBe(16);
    expect(upMove.result.scoreDelta).toBe(16);

    const downSetup = matrixToTiles([
      [8, 0, 0, 0],
      [8, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    const downMove = moveTiles(downSetup.tiles, 'down', downSetup.nextId, constantRng(0.5));
    const downBoard = tilesToMatrix(
      downMove.result.tiles.filter((t) => t.id !== downMove.result.spawnedTile?.id),
    );
    expect(downBoard[3][0]).toBe(16);
  });

  it('prevents a merged tile from merging twice in the same move', () => {
    const setup1 = matrixToTiles([
      [2, 2, 4, 0],
      [2, 2, 2, 2],
      [2, 2, 2, 0],
      [0, 4, 2, 2],
    ]);
    const leftRes = moveTiles(setup1.tiles, 'left', setup1.nextId, constantRng(0));
    const board = tilesToMatrix(
      leftRes.result.tiles.filter((t) => t.id !== leftRes.result.spawnedTile?.id),
    );

    expect(board[0]).toEqual([4, 4, 0, 0]);
    expect(board[1]).toEqual([4, 4, 0, 0]);
    expect(board[2]).toEqual([4, 2, 0, 0]);
    expect(board[3]).toEqual([4, 4, 0, 0]);
    expect(leftRes.result.scoreDelta).toBe(4 + 8 + 4 + 4);
  });

  it('ignores no-op movements and does not spawn a new tile', () => {
    const setup = matrixToTiles([
      [2, 4, 8, 16],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const res = moveTiles(setup.tiles, 'left', setup.nextId);
    expect(res.result.moved).toBe(false);
    expect(res.result.scoreDelta).toBe(0);
    expect(res.result.spawnedTile).toBeNull();
    expect(res.result.tiles.length).toBe(4);
    expect(res.nextId).toBe(setup.nextId);
  });

  it('detects game over only when full and no horizontal or vertical merges exist', () => {
    const deadBoard = matrixToTiles([
      [2, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 16],
      [16, 8, 4, 2],
    ]);
    expect(canMove(deadBoard.tiles)).toBe(false);
    expect(isGameOver(deadBoard.tiles)).toBe(true);

    const horizontalMergeBoard = matrixToTiles([
      [2, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 8],
      [16, 8, 4, 2],
    ]);
    expect(canMove(horizontalMergeBoard.tiles)).toBe(true);
    expect(isGameOver(horizontalMergeBoard.tiles)).toBe(false);

    const verticalMergeBoard = matrixToTiles([
      [2, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 16],
      [16, 8, 4, 16],
    ]);
    expect(canMove(verticalMergeBoard.tiles)).toBe(true);
    expect(isGameOver(verticalMergeBoard.tiles)).toBe(false);
  });

  it('marks game over immediately when the final spawned tile seals the board', () => {
    const almostDead = matrixToTiles([
      [4, 8, 16, 32],
      [32, 16, 8, 4],
      [4, 8, 16, 32],
      [0, 32, 16, 8],
    ]);
    // Moving left shifts row 3 -> [32, 16, 8, 0], then rng=0 spawns 2 at (3,3) -> [32, 16, 8, 2],
    // leaving no horizontal or vertical matching neighbors.
    const res = moveTiles(almostDead.tiles, 'left', almostDead.nextId, constantRng(0));
    expect(res.result.moved).toBe(true);
    expect(res.result.isGameOver).toBe(true);
  });
});
