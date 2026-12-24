import { Score } from '../models/score.model.js';

async function queryLeaderboard(sinceDate = null) {
  const matchStage = sinceDate ? [{ $match: { createdAt: { $gte: sinceDate } } }] : [];

  const rows = await Score.aggregate([
    ...matchStage,
    { $sort: { score: -1, createdAt: 1 } },
    {
      $group: {
        _id: '$playerId',
        score: { $first: '$score' },
        highestTile: { $first: '$highestTile' },
        createdAt: { $first: '$createdAt' },
      },
    },
    { $sort: { score: -1, createdAt: 1 } },
    { $limit: 50 },
    {
      $lookup: {
        from: 'players',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: { path: '$player', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        displayName: { $ifNull: ['$player.displayName', 'Bloom Player'] },
        avatar: { $ifNull: ['$player.avatar', 'lotus'] },
        score: 1,
        highestTile: 1,
        createdAt: 1,
      },
    },
  ]);

  return rows.map((entry, idx) => ({
    rank: idx + 1,
    displayName: entry.displayName,
    avatar: entry.avatar,
    score: entry.score,
    highestTile: entry.highestTile,
    createdAt: entry.createdAt,
  }));
}

export async function getAllTimeLeaderboard(_req, res, next) {
  try {
    const entries = await queryLeaderboard(null);
    return res.json({ period: 'all', entries });
  } catch (error) {
    return next(error);
  }
}

export async function getWeeklyLeaderboard(_req, res, next) {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const entries = await queryLeaderboard(sevenDaysAgo);
    return res.json({ period: 'weekly', entries });
  } catch (error) {
    return next(error);
  }
}
