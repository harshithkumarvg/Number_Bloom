import { describe, expect, it } from 'vitest';
import {
  isPowerOfTwoTile,
  validateBoardMatrix,
  validateScoreSubmission,
} from '../src/services/score-validator.service.js';

describe('score-validator.service', () => {
  it('accepts valid powers of two and valid game scores', () => {
    expect(isPowerOfTwoTile(2)).toBe(true);
    expect(isPowerOfTwoTile(2048)).toBe(true);
    expect(isPowerOfTwoTile(3)).toBe(false);
    expect(isPowerOfTwoTile(0)).toBe(false);

    expect(validateScoreSubmission({ score: 0, highestTile: 2, totalMoves: 0 })).toEqual({
      valid: true,
    });
    expect(validateScoreSubmission({ score: 1280, highestTile: 128, totalMoves: 95 })).toEqual({
      valid: true,
    });
  });

  it('rejects tampered odd, negative, or impossible scores', () => {
    expect(validateScoreSubmission({ score: 15, highestTile: 16, totalMoves: 10 }).valid).toBe(
      false,
    );
    expect(validateScoreSubmission({ score: -4, highestTile: 4, totalMoves: 1 }).valid).toBe(false);
    expect(validateScoreSubmission({ score: 20, highestTile: 2, totalMoves: 10 }).valid).toBe(
      false,
    );
    expect(validateScoreSubmission({ score: 50000, highestTile: 16, totalMoves: 5 }).valid).toBe(
      false,
    );
  });

  it('validates 4x4 board matrices strictly', () => {
    expect(
      validateBoardMatrix([
        [2, 0, 4, 8],
        [0, 16, 0, 0],
        [0, 0, 32, 0],
        [0, 0, 0, 64],
      ]),
    ).toBe(true);

    expect(validateBoardMatrix([[2, 3, 0, 0]])).toBe(false);
    expect(
      validateBoardMatrix([
        [2, 0, 4, 3],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]),
    ).toBe(false);
  });
});
