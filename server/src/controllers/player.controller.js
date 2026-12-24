import bcrypt from 'bcryptjs';
import { Player } from '../models/player.model.js';
import { signPlayerToken } from '../middleware/auth.middleware.js';

export async function createPlayer(req, res, next) {
  try {
    const rawName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
    const displayName = rawName.slice(0, 24) || 'Bloom Player';
    const avatar =
      typeof req.body?.avatar === 'string' && req.body.avatar.trim()
        ? req.body.avatar.trim().slice(0, 32)
        : 'lotus';

    const doc = {
      displayName,
      avatar,
    };

    if (typeof req.body?.email === 'string' && req.body.email.trim()) {
      doc.email = req.body.email.trim().toLowerCase();
    }

    if (typeof req.body?.password === 'string' && req.body.password.length >= 8) {
      doc.passwordHash = await bcrypt.hash(req.body.password, 10);
    }

    const player = await Player.create(doc);
    const token = signPlayerToken(player._id);

    return res.status(201).json({
      player: {
        id: String(player._id),
        displayName: player.displayName,
        avatar: player.avatar,
        createdAt: player.createdAt,
      },
      token,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    return next(error);
  }
}

export async function getPlayerById(req, res, next) {
  try {
    const player = await Player.findById(req.params.id)
      .select('_id displayName avatar createdAt updatedAt')
      .lean();

    if (!player) {
      return res.status(404).json({ error: 'Player not found.' });
    }

    return res.json({
      id: String(player._id),
      displayName: player.displayName,
      avatar: player.avatar,
      createdAt: player.createdAt,
      updatedAt: player.updatedAt,
    });
  } catch (error) {
    return next(error);
  }
}
