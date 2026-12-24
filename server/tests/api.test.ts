import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { signPlayerToken } from '../src/middleware/auth.middleware.js';
import { Player } from '../src/models/player.model.js';
import { Score } from '../src/models/score.model.js';
import { PlayerStatistics } from '../src/models/player-statistics.model.js';

describe('Number Bloom REST API', () => {
  const app = createApp();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'number-bloom-api' });
  });

  it('rejects invalid ObjectId params with 400', async () => {
    const res = await request(app).get('/api/players/not-an-object-id');
    expect(res.status).toBe(400);
  });

  it('requires authentication on protected routes', async () => {
    const res = await request(app).post('/api/scores').send({
      playerId: new mongoose.Types.ObjectId().toString(),
      score: 120,
      highestTile: 16,
      totalMoves: 20,
    });
    expect(res.status).toBe(401);
  });

  it('rejects invalid score submissions even when authenticated', async () => {
    const playerId = new mongoose.Types.ObjectId().toString();
    const token = signPlayerToken(playerId);

    const res = await request(app)
      .post('/api/scores')
      .set('Authorization', `Bearer ${token}`)
      .send({
        playerId,
        score: 17, // invalid odd score
        highestTile: 16,
        totalMoves: 20,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('even');
  });

  it('accepts valid authenticated score submissions and never exposes PII on leaderboard', async () => {
    const playerId = new mongoose.Types.ObjectId().toString();
    const token = signPlayerToken(playerId);

    const createScoreSpy = vi.spyOn(Score, 'create').mockResolvedValue({
      _id: new mongoose.Types.ObjectId(),
      playerId,
      score: 2048,
      highestTile: 256,
      totalMoves: 140,
      createdAt: new Date(),
    });
    vi.spyOn(PlayerStatistics, 'findOneAndUpdate').mockResolvedValue({});

    const submitRes = await request(app)
      .post('/api/scores')
      .set('Authorization', `Bearer ${token}`)
      .send({
        playerId,
        score: 2048,
        highestTile: 256,
        totalMoves: 140,
      });

    expect(submitRes.status).toBe(201);
    expect(createScoreSpy).toHaveBeenCalledTimes(1);

    vi.spyOn(Score, 'aggregate').mockResolvedValue([
      {
        displayName: 'BloomAce',
        avatar: 'lotus',
        score: 2048,
        highestTile: 256,
        createdAt: new Date().toISOString(),
      },
    ]);

    const lbRes = await request(app).get('/api/leaderboard');
    expect(lbRes.status).toBe(200);
    expect(lbRes.body.entries.length).toBe(1);
    expect(lbRes.body.entries[0]).toMatchObject({
      rank: 1,
      displayName: 'BloomAce',
      score: 2048,
      highestTile: 256,
    });
    expect(lbRes.body.entries[0].email).toBeUndefined();
  });

  it('creates player without returning email or passwordHash', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    vi.spyOn(Player, 'create').mockResolvedValue({
      _id: fakeId,
      displayName: 'Harshith',
      avatar: 'crown',
      email: 'private@example.com',
      createdAt: new Date(),
    });

    const res = await request(app).post('/api/players').send({
      displayName: 'Harshith',
      avatar: 'crown',
      email: 'private@example.com',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.player.displayName).toBe('Harshith');
    expect(res.body.player.email).toBeUndefined();
    expect(res.body.player.passwordHash).toBeUndefined();
  });
});
