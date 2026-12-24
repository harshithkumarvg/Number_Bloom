import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AudioService } from '../../core/services/audio.service';
import {
  LeaderboardService,
  type LeaderboardResponse,
} from '../../core/services/leaderboard.service';
import { ScoreService } from '../../core/services/score.service';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="goHome()" aria-label="Back to home">
            <ion-icon slot="icon-only" name="chevron-back"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Leaderboard</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="nb-page-shell lb-shell">
        <div class="local-best-card">
          <div>
            <span class="label">Your Local Best</span>
            <strong>{{ scoreService.bestScore() }}</strong>
          </div>
          <div class="trophy-badge">
            <ion-icon name="trophy"></ion-icon>
          </div>
        </div>

        <ion-segment [value]="period()" (ionChange)="onPeriodChange($event.detail.value)">
          <ion-segment-button value="all">
            <ion-label>All-Time</ion-label>
          </ion-segment-button>
          <ion-segment-button value="weekly">
            <ion-label>Weekly</ion-label>
          </ion-segment-button>
        </ion-segment>

        @if (loading()) {
          <div class="nb-card status-card">
            <div class="pulse-ring" aria-hidden="true"></div>
            <p>Fetching colorful rankings...</p>
          </div>
        } @else if (response().entries.length > 0) {
          <div class="nb-card entries-list">
            @for (entry of response().entries; track entry.rank) {
              <div class="entry-row">
                <span class="rank-pill" [class]="getRankClass(entry.rank)">#{{ entry.rank }}</span>
                <div class="player-info">
                  <strong>{{ entry.displayName }}</strong>
                  <span>Best tile {{ entry.highestTile }}</span>
                </div>
                <strong class="entry-score">{{ entry.score }}</strong>
              </div>
            }
          </div>
        } @else {
          <div class="nb-card status-card">
            <div class="offline-icon">
              <ion-icon name="cloud-offline"></ion-icon>
            </div>
            <h3>Offline Mode Active</h3>
            <p>
              {{
                response().message ||
                  'Global weekly and all-time leaderboards appear when connected to the optional backend.'
              }}
            </p>
          </div>
        }
      </div>
    </ion-content>
  `,
  styles: [
    `
      .lb-shell {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .local-best-card {
        padding: 18px 20px;
        border-radius: 18px;
        background: linear-gradient(135deg, #7559d9 0%, #c752d6 55%, #ff6b8b 100%);
        color: #ffffff;
        box-shadow: var(--nb-shadow-purple);
        display: flex;
        align-items: center;
        justify-content: space-between;

        .label {
          display: block;
          font-size: 0.76rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          opacity: 0.9;
        }

        strong {
          font-size: 1.9rem;
          font-weight: 900;
        }
      }

      .trophy-badge {
        width: 50px;
        height: 50px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.22);
        color: #ffe066;
        display: grid;
        place-items: center;
        font-size: 1.5rem;
      }

      .status-card {
        padding: 28px 20px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;

        h3 {
          margin: 4px 0 0;
          font-size: 1.12rem;
          font-weight: 800;
        }

        p {
          margin: 0;
          font-size: 0.88rem;
          color: var(--nb-text-secondary);
          line-height: 1.5;
        }
      }

      .offline-icon {
        width: 54px;
        height: 54px;
        border-radius: 18px;
        background: linear-gradient(135deg, rgba(117, 89, 217, 0.14), rgba(46, 196, 182, 0.18));
        color: var(--nb-primary);
        display: grid;
        place-items: center;
        font-size: 1.8rem;
      }

      .pulse-ring {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 4px solid rgba(117, 89, 217, 0.2);
        border-top-color: var(--nb-primary);
        animation: nbSpinSlow 750ms linear infinite;
      }

      .entries-list {
        overflow: hidden;
      }

      .entry-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 13px 16px;
        border-bottom: 1px solid var(--nb-border);

        &:last-child {
          border-bottom: none;
        }
      }

      .rank-pill {
        min-width: 36px;
        height: 28px;
        padding: 0 8px;
        border-radius: 999px;
        background: var(--nb-primary-tint);
        color: var(--nb-primary);
        font-size: 0.8rem;
        font-weight: 900;
        display: grid;
        place-items: center;

        &.gold {
          background: linear-gradient(135deg, #ffe066, #ff9f43);
          color: #ffffff;
        }
        &.silver {
          background: linear-gradient(135deg, #cbd5e1, #94a3b8);
          color: #ffffff;
        }
        &.bronze {
          background: linear-gradient(135deg, #f3a86b, #cd7f32);
          color: #ffffff;
        }
      }

      .player-info {
        flex: 1;
        display: flex;
        flex-direction: column;

        strong {
          font-size: 0.95rem;
          font-weight: 800;
        }

        span {
          font-size: 0.76rem;
          color: var(--nb-text-secondary);
        }
      }

      .entry-score {
        font-size: 1.05rem;
        font-weight: 900;
        color: var(--nb-primary);
      }
    `,
  ],
})
export class LeaderboardPage implements OnInit {
  private readonly leaderboardService = inject(LeaderboardService);
  readonly scoreService = inject(ScoreService);
  private readonly audio = inject(AudioService);
  private readonly router = inject(Router);

  readonly period = signal<'all' | 'weekly'>('all');
  readonly loading = signal<boolean>(false);
  readonly response = signal<LeaderboardResponse>({
    configured: false,
    offline: true,
    entries: [],
  });

  async ngOnInit(): Promise<void> {
    await this.scoreService.init();
    await this.fetchLeaderboard();
  }

  getRankClass(rank: number): string {
    if (rank === 1) {
      return 'gold';
    }
    if (rank === 2) {
      return 'silver';
    }
    if (rank === 3) {
      return 'bronze';
    }
    return '';
  }

  async onPeriodChange(value: string | number | undefined): Promise<void> {
    const next = value === 'weekly' ? 'weekly' : 'all';
    this.period.set(next);
    await this.fetchLeaderboard();
  }

  async fetchLeaderboard(): Promise<void> {
    this.loading.set(true);
    try {
      const res = await this.leaderboardService.getLeaderboard(this.period());
      this.response.set(res);
    } finally {
      this.loading.set(false);
    }
  }

  async goHome(): Promise<void> {
    this.audio.playClick();
    await this.router.navigate(['/home']);
  }
}
