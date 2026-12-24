import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 24,
      default: 'Bloom Player',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      select: false,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    avatar: {
      type: String,
      trim: true,
      default: 'lotus',
      maxlength: 32,
    },
    settings: {
      soundEnabled: { type: Boolean, default: true },
      musicEnabled: { type: Boolean, default: false },
      vibrationEnabled: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  },
);

export const Player = mongoose.models.Player || mongoose.model('Player', playerSchema);
