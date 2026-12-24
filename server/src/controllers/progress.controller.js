import mongoose from 'mongoose';
import { GameProgress } from '../models/game-progress.model.js';
import { validateBoardMatrix } from '../services/score-validator.service.js';

export async function saveProgress(req, res, next) {
  try {
    const { playerId, board, score, bestScore } = req.body ?? {};
    if (!playerId || !mongoose.Types.ObjectId.isValid(playerId)) {
      return res.status(400).json({ error: 'Valid playerId is required.' });
    }
    if (req.authPlayerId && req.authPlayerId !== String(playerId)) {
      return res.status(403).json({ error: 'Forbidden: cannot modify another player progress.' });
    }
    if (!validateBoardMatrix(board)) {
      return res.status(400).json({ error: 'board must be a valid 4x4 matrix of 0 or powers of 2.' });
    }
    if (!Number.isInteger(score) || score < 0 || !Number.isInteger(bestScore) || bestScore < 0) {
      return res.status(400).json({ error: 'score and bestScore must be non-negative integers.' });
    }

    const updated = await GameProgress.findOneAndUpdate(
      { playerId },
      { board, score, bestScore: Math.max(score, bestScore) },
      { upsert: true, new: true },
    ).lean();

    return res.json({
      playerId: String(updated.playerId),
      board: updated.board,
      score: updated.score,
      bestScore: updated.bestScore,
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProgress(req, res, next) {
  try {
    if (req.authPlayerId && req.authPlayerId !== String(req.params.playerId)) {
      return res.status(403).json({ error: 'Forbidden: cannot access another player progress.' });
    }

    const progress = await GameProgress.findOne({ playerId: req.params.playerId }).lean();
    if (!progress) {
      return res.status(404).json({ error: 'Saved progress not found.' });
    }

    return res.json({
      playerId: String(progress.playerId),
      board: progress.board,
      score: progress.score,
      bestScore: progress.bestScore,
      updatedAt: progress.updatedAt,
    });
  } catch (error) {
    return next(error);
  }
}
