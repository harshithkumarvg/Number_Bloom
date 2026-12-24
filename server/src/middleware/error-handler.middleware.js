import { env } from '../config/env.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const payload = {
    error: status >= 500 && env.nodeEnv === 'production' ? 'Internal server error.' : err.message,
  };
  res.status(status).json(payload);
}
