import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { LeaderboardEntry, PlayerProfile } from '../models/player.model';

export interface LeaderboardResponse {
  configured: boolean;
  offline: boolean;
  entries: LeaderboardEntry[];
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private readonly http = inject(HttpClient);

  isConfigured(): boolean {
    return Boolean(environment.apiBaseUrl && environment.apiBaseUrl.trim().length > 0);
  }

  async getLeaderboard(period: 'all' | 'weekly'): Promise<LeaderboardResponse> {
    if (!this.isConfigured()) {
      return {
        configured: false,
        offline: true,
        entries: [],
        message: 'Online leaderboards activate once the Number Bloom backend URL is configured.',
      };
    }

    const base = environment.apiBaseUrl.replace(/\/+$/, '');
    const endpoint =
      period === 'weekly' ? `${base}/api/leaderboard/weekly` : `${base}/api/leaderboard`;

    try {
      const response = await firstValueFrom(
        this.http.get<{ entries?: LeaderboardEntry[] } | LeaderboardEntry[]>(endpoint),
      );
      const entries = Array.isArray(response) ? response : (response.entries ?? []);
      return {
        configured: true,
        offline: false,
        entries,
      };
    } catch {
      return {
        configured: true,
        offline: true,
        entries: [],
        message: 'Unable to reach leaderboard right now. Your best scores are saved locally.',
      };
    }
  }

  async submitScore(
    profile: PlayerProfile,
    score: number,
    highestTile: number,
    totalMoves: number,
  ): Promise<boolean> {
    if (!this.isConfigured() || !profile.id) {
      return false;
    }

    const base = environment.apiBaseUrl.replace(/\/+$/, '');
    try {
      await firstValueFrom(
        this.http.post(`${base}/api/scores`, {
          playerId: profile.id,
          score,
          highestTile,
          totalMoves,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
}
