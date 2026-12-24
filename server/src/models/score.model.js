import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    highestTile: {
      type: Number,
      required: true,
      min: 2,
    },
    totalMoves: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

scoreSchema.index({ createdAt: -1, score: -1 });

export const Score = mongoose.models.Score || mongoose.model('Score', scoreSchema);
