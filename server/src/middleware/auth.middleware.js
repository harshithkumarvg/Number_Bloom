import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signPlayerToken(playerId) {
  return jwt.sign({ sub: String(playerId) }, env.jwtSecret, { expiresIn: '30d' });
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      req.authPlayerId = typeof payload.sub === 'string' ? payload.sub : undefined;
    } catch {
      req.authPlayerId = undefined;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.authPlayerId = typeof payload.sub === 'string' ? payload.sub : undefined;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}
