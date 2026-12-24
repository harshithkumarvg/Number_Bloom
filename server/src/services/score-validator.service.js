/**
 * Validates game scores server-side so obviously tampered or impossible values are rejected.
 */
export function isPowerOfTwoTile(value) {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 2 &&
    value <= 131072 &&
    (value & (value - 1)) === 0
  );
}

export function validateScoreSubmission({ score, highestTile, totalMoves }) {
  if (!Number.isInteger(score) || score < 0) {
    return { valid: false, reason: 'Score must be a non-negative integer.' };
  }

  // Every merge adds a power of 2 >= 4, so all valid scores are even integers.
  if (score % 2 !== 0) {
    return { valid: false, reason: 'Score must be an even integer.' };
  }

  if (!isPowerOfTwoTile(highestTile)) {
    return { valid: false, reason: 'highestTile must be a valid power of 2.' };
  }

  if (!Number.isInteger(totalMoves) || totalMoves < 0) {
    return { valid: false, reason: 'totalMoves must be a non-negative integer.' };
  }

  if (score > 0 && highestTile < 4) {
    return { valid: false, reason: 'Positive score requires at least one merged tile (>= 4).' };
  }

  if (score > 0 && totalMoves === 0) {
    return { valid: false, reason: 'Positive score requires at least one move.' };
  }

  // Upper bound sanity check: even with pure 4-spawns and merges every move,
  // score per move is bounded by total tile value capacity on a 4x4 board.
  const maxReasonableScore = Math.max(4, totalMoves * highestTile);
  if (score > maxReasonableScore) {
    return { valid: false, reason: 'Score exceeds plausible bounds for move count and highest tile.' };
  }

  return { valid: true };
}

export function validateBoardMatrix(board) {
  if (!Array.isArray(board) || board.length !== 4) {
    return false;
  }

  for (const row of board) {
    if (!Array.isArray(row) || row.length !== 4) {
      return false;
    }
    for (const cell of row) {
      if (cell !== 0 && !isPowerOfTwoTile(cell)) {
        return false;
      }
    }
  }

  return true;
}
