import { Router } from 'express';
import {
  getAllTimeLeaderboard,
  getWeeklyLeaderboard,
} from '../controllers/leaderboard.controller.js';
import { createPlayer, getPlayerById } from '../controllers/player.controller.js';
import { getProgress, saveProgress } from '../controllers/progress.controller.js';
import { getPlayerScores, submitScore } from '../controllers/score.controller.js';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { scoreSubmitLimiter } from '../middleware/rate-limiter.middleware.js';
import { validateObjectIdParam } from '../middleware/validate.middleware.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'number-bloom-api' });
});

// Players
apiRouter.post('/players', createPlayer);
apiRouter.get('/players/:id', validateObjectIdParam('id'), getPlayerById);

// Scores (protected + rate-limited)
apiRouter.post('/scores', requireAuth, scoreSubmitLimiter, submitScore);
apiRouter.get('/scores/:playerId', validateObjectIdParam('playerId'), getPlayerScores);

// Leaderboards (public non-PII)
apiRouter.get('/leaderboard', getAllTimeLeaderboard);
apiRouter.get('/leaderboard/weekly', getWeeklyLeaderboard);

// Cloud Progress (protected)
apiRouter.post('/progress', requireAuth, saveProgress);
apiRouter.get('/progress/:playerId', requireAuth, validateObjectIdParam('playerId'), getProgress);

// Settings (protected)
apiRouter.get('/settings/:playerId', requireAuth, validateObjectIdParam('playerId'), getSettings);
apiRouter.put('/settings/:playerId', requireAuth, validateObjectIdParam('playerId'), updateSettings);
