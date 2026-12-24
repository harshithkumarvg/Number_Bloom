import { Player } from '../models/player.model.js';

export async function getSettings(req, res, next) {
  try {
    if (req.authPlayerId && req.authPlayerId !== String(req.params.playerId)) {
      return res.status(403).json({ error: 'Forbidden: cannot access another player settings.' });
    }

    const player = await Player.findById(req.params.playerId).select('settings').lean();
    if (!player) {
      return res.status(404).json({ error: 'Player not found.' });
    }
    return res.json({ settings: player.settings });
  } catch (error) {
    return next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    if (req.authPlayerId && req.authPlayerId !== String(req.params.playerId)) {
      return res.status(403).json({ error: 'Forbidden: cannot update another player settings.' });
    }

    const { soundEnabled, musicEnabled, vibrationEnabled } = req.body ?? {};
    if (
      typeof soundEnabled !== 'boolean' ||
      typeof musicEnabled !== 'boolean' ||
      typeof vibrationEnabled !== 'boolean'
    ) {
      return res.status(400).json({
        error: 'soundEnabled, musicEnabled, and vibrationEnabled must be booleans.',
      });
    }

    const player = await Player.findByIdAndUpdate(
      req.params.playerId,
      { settings: { soundEnabled, musicEnabled, vibrationEnabled } },
      { new: true },
    )
      .select('settings')
      .lean();

    if (!player) {
      return res.status(404).json({ error: 'Player not found.' });
    }

    return res.json({ settings: player.settings });
  } catch (error) {
    return next(error);
  }
}
