export interface PlayerProfile {
  id?: string;
  displayName: string;
  avatar: string;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatar: string;
  score: number;
  highestTile: number;
  createdAt?: string;
}
