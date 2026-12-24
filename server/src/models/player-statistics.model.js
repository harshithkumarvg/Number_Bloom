import mongoose from 'mongoose';

const playerStatisticsSchema = new mongoose.Schema(
  {
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      unique: true,
    },
    gamesPlayed: { type: Number, default: 0, min: 0 },
    highestScore: { type: Number, default: 0, min: 0 },
    totalMerges: { type: Number, default: 0, min: 0 },
    totalMoves: { type: Number, default: 0, min: 0 },
    totalPlayTime: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
  },
);

export const PlayerStatistics =
  mongoose.models.PlayerStatistics ||
  mongoose.model('PlayerStatistics', playerStatisticsSchema);
