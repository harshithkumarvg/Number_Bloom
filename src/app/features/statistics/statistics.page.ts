import { Component, OnInit, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AudioService } from '../../core/services/audio.service';
import { ScoreService } from '../../core/services/score.service';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="goHome()" aria-label="Back to home">
            <ion-icon slot="icon-only" name="chevron-back"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Statistics</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="nb-page-shell stats-shell">
        <div class="stats-grid">
          <div class="nb-card metric-card purple">
            <div class="metric-icon purple">
              <ion-icon name="grid"></ion-icon>
            </div>
            <span class="metric-label">Games Played</span>
            <strong class="metric-value">{{ stats().totalGames }}</strong>
          </div>

          <div class="nb-card metric-card amber">
            <div class="metric-icon amber">
              <ion-icon name="trophy"></ion-icon>
            </div>
            <span class="metric-label">Highest Score</span>
            <strong class="metric-value accent">{{ stats().highestScore }}</strong>
          </div>

          <div class="nb-card metric-card coral">
            <div class="metric-icon coral">
              <ion-icon name="flame"></ion-icon>
            </div>
            <span class="metric-label">Highest Tile</span>
            <strong class="metric-value">{{ stats().highestTile || '—' }}</strong>
          </div>

          <div class="nb-card metric-card teal">
            <div class="metric-icon teal">
              <ion-icon name="sparkles"></ion-icon>
            </div>
            <span class="metric-label">Total Merges</span>
            <strong class="metric-value">{{ stats().totalMerges }}</strong>
          </div>

          <div class="nb-card metric-card sky">
            <div class="metric-icon sky">
              <ion-icon name="checkmark-circle"></ion-icon>
            </div>
            <span class="metric-label">Total Moves</span>
            <strong class="metric-value">{{ stats().totalMoves }}</strong>
          </div>

          <div class="nb-card metric-card emerald">
            <div class="metric-icon emerald">
              <ion-icon name="time"></ion-icon>
            </div>
            <span class="metric-label">Play Time</span>
            <strong class="metric-value">{{ formattedPlayTime() }}</strong>
          </div>
        </div>

        <button type="button" class="reset-btn nb-btn-pressable" (click)="confirmReset()">
          <ion-icon name="trash"></ion-icon>
          <span>Reset Statistics</span>
        </button>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .stats-shell {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .metric-card {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        border-top: 4px solid transparent;

        &.purple {
          border-top-color: var(--nb-primary);
        }
        &.amber {
          border-top-color: var(--nb-amber);
        }
        &.coral {
          border-top-color: var(--nb-coral);
        }
        &.teal {
          border-top-color: var(--nb-mint);
        }
        &.sky {
          border-top-color: var(--nb-sky);
        }
        &.emerald {
          border-top-color: var(--nb-success);
        }
      }

      .metric-icon {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        color: #ffffff;
        display: grid;
        place-items: center;
        font-size: 1.15rem;

        &.purple {
          background: linear-gradient(135deg, #9b83e8, #7559d9);
        }
        &.amber {
          background: linear-gradient(135deg, #ffc15e, #ff9f43);
        }
        &.coral {
          background: linear-gradient(135deg, #ff8da6, #ff6b8b);
        }
        &.teal {
          background: linear-gradient(135deg, #4fd1c5, #2ec4b6);
        }
        &.sky {
          background: linear-gradient(135deg, #74c0fc, #4ea8de);
        }
        &.emerald {
          background: linear-gradient(135deg, #6bd98e, #4b9b72);
        }
      }

      .metric-label {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--nb-text-secondary);
      }

      .metric-value {
        font-size: 1.55rem;
        font-weight: 900;
        color: var(--nb-text);
      }

      .metric-value.accent {
        color: var(--nb-primary);
      }

      .reset-btn {
        min-height: 46px;
        border-radius: 14px;
        border: 1px solid rgba(212, 88, 88, 0.28);
        background: rgba(212, 88, 88, 0.08);
        color: var(--nb-danger);
        font-size: 0.92rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
    `,
  ],
})
export class StatisticsPage implements OnInit {
  private readonly scoreService = inject(ScoreService);
  private readonly audio = inject(AudioService);
  private readonly router = inject(Router);
  private readonly alertCtrl = inject(AlertController);

  readonly stats = this.scoreService.statistics;

  readonly formattedPlayTime = computed(() => {
    const total = this.stats().totalPlayTimeSeconds;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  });

  async ngOnInit(): Promise<void> {
    await this.scoreService.init();
  }

  async confirmReset(): Promise<void> {
    this.audio.playClick();
    const alert = await this.alertCtrl.create({
      header: 'Reset Statistics?',
      message: 'This clears move, merge, and game counters while preserving your best score.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Reset',
          role: 'destructive',
          handler: () => {
            void this.scoreService.resetStatistics();
          },
        },
      ],
    });
    await alert.present();
  }

  async goHome(): Promise<void> {
    this.audio.playClick();
    await this.router.navigate(['/home']);
  }
}
