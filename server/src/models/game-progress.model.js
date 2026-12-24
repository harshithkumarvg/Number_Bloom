import mongoose from 'mongoose';

const gameProgressSchema = new mongoose.Schema(
  {
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      unique: true,
    },
    board: {
      type: [[Number]],
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    bestScore: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const GameProgress =
  mongoose.models.GameProgress || mongoose.model('GameProgress', gameProgressSchema);
