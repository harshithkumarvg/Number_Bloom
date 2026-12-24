import mongoose from 'mongoose';
import { PlayerStatistics } from '../models/player-statistics.model.js';
import { Score } from '../models/score.model.js';
import { validateScoreSubmission } from '../services/score-validator.service.js';

export async function submitScore(req, res, next) {
  try {
    const { playerId, score, highestTile, totalMoves, merges = 0, playTime = 0 } = req.body ?? {};

    if (!playerId || !mongoose.Types.ObjectId.isValid(playerId)) {
      return res.status(400).json({ error: 'Valid playerId is required.' });
    }

    if (req.authPlayerId && req.authPlayerId !== String(playerId)) {
      return res.status(403).json({ error: 'Forbidden: cannot submit scores for another player.' });
    }

    const validation = validateScoreSubmission({ score, highestTile, totalMoves });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason });
    }

    const created = await Score.create({
      playerId,
      score,
      highestTile,
      totalMoves,
    });

    await PlayerStatistics.findOneAndUpdate(
      { playerId },
      {
        $inc: {
          gamesPlayed: 1,
          totalMerges: Number.isInteger(merges) && merges >= 0 ? merges : 0,
          totalMoves,
          totalPlayTime: Number.isInteger(playTime) && playTime >= 0 ? playTime : 0,
        },
        $max: {
          highestScore: score,
        },
      },
      { upsert: true, new: true },
    );

    return res.status(201).json({
      id: String(created._id),
      playerId: String(created.playerId),
      score: created.score,
      highestTile: created.highestTile,
      totalMoves: created.totalMoves,
      createdAt: created.createdAt,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getPlayerScores(req, res, next) {
  try {
    const scores = await Score.find({ playerId: req.params.playerId })
      .sort({ score: -1, createdAt: -1 })
      .limit(20)
      .select('_id score highestTile totalMoves createdAt')
      .lean();

    return res.json({ scores });
  } catch (error) {
    return next(error);
  }
}
