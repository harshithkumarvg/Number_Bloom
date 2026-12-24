import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { AudioService } from '../../core/services/audio.service';
import { GameService } from '../../core/services/game.service';
import { LoadingService } from '../../core/services/loading.service';
import { ScoreService } from '../../core/services/score.service';
import { SettingsService } from '../../core/services/settings.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

interface ShowcaseTile {
  value: number;
  gradient: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [IonContent, IonIcon, BrandLogoComponent],
  template: `
    <ion-content [fullscreen]="true">
      <div class="ambient-orbs" aria-hidden="true">
        <span class="orb orb-1"></span>
        <span class="orb orb-2"></span>
        <span class="orb orb-3"></span>
      </div>

      <div class="nb-page-shell home-shell">
        <header class="home-topbar">
          <span class="version-pill">
            <ion-icon name="sparkles"></ion-icon>
            4×4 Bloom
          </span>

          <div class="topbar-actions">
            <button
              type="button"
              class="icon-pill splash-pill nb-btn-pressable"
              (click)="onReplaySplash()"
              aria-label="Replay splash screen"
              title="Replay splash screen"
            >
              <ion-icon name="sparkles"></ion-icon>
            </button>

            <button
              type="button"
              class="icon-pill nb-btn-pressable"
              (click)="onToggleSound()"
              [attr.aria-label]="settings.soundEnabled() ? 'Mute sound' : 'Enable sound'"
            >
              <ion-icon [name]="settings.soundEnabled() ? 'volume-high' : 'volume-mute'"></ion-icon>
            </button>
          </div>
        </header>

        <section class="hero-section">
          <button
            type="button"
            class="logo-interactive-btn"
            [class.boing]="logoPopping()"
            (click)="onLogoTap()"
            aria-label="Number Bloom logo"
          >
            <app-brand-logo [animated]="true" subtitle="Slide, combine, and bloom in color" />
          </button>

          <div class="showcase-strip" aria-label="Interactive number tiles">
            @for (item of showcaseTiles; track item.value) {
              <button
                type="button"
                class="showcase-tile nb-btn-pressable"
                [class.popped]="activeShowcaseTile() === item.value"
                [style.background]="item.gradient"
                (click)="onShowcaseTileTap(item.value)"
                [attr.aria-label]="'Play note for tile ' + item.value"
              >
                {{ item.value }}
              </button>
            }
          </div>
        </section>

        <section class="summary-grid">
          <div class="nb-card stat-tile gold-accent">
            <div class="stat-head">
              <span class="stat-label">Best Score</span>
              <ion-icon name="trophy" class="stat-mini-icon gold"></ion-icon>
            </div>
            <strong class="stat-value">{{ score.bestScore() }}</strong>
          </div>

          <div class="nb-card stat-tile purple-accent">
            <div class="stat-head">
              <span class="stat-label">Next Target</span>
              <ion-icon name="flame" class="stat-mini-icon coral"></ion-icon>
            </div>
            <strong class="stat-value accent">{{ nextChallengeTarget() }}</strong>
            <div class="target-bar">
              <div class="target-fill" [style.width.%]="targetProgressPercent()"></div>
            </div>
          </div>
        </section>

        <section class="play-actions">
          <button type="button" class="primary-play-btn nb-btn-pressable" (click)="onPlay()">
            <span class="btn-shimmer" aria-hidden="true"></span>
            <ion-icon name="play"></ion-icon>
            <span>{{ game.hasActiveGame() ? 'Continue Game' : 'Play Now' }}</span>
          </button>

          @if (game.hasActiveGame()) {
            <button type="button" class="secondary-new-btn nb-btn-pressable" (click)="onNewGame()">
              <ion-icon name="refresh"></ion-icon>
              <span>Start Fresh Board</span>
            </button>
          }
        </section>

        <nav class="nav-grid" aria-label="Game menu">
          <button type="button" class="nb-card nav-card teal nb-btn-pressable" (click)="go('/statistics')">
            <div class="nav-icon-wrap teal">
              <ion-icon name="bar-chart"></ion-icon>
            </div>
            <span class="nav-title">Statistics</span>
            <span class="nav-sub">{{ score.statistics().totalGames }} games played</span>
          </button>

          <button type="button" class="nb-card nav-card amber nb-btn-pressable" (click)="go('/leaderboard')">
            <div class="nav-icon-wrap amber">
              <ion-icon name="trophy"></ion-icon>
            </div>
            <span class="nav-title">Leaderboard</span>
            <span class="nav-sub">Top bloomers</span>
          </button>

          <button type="button" class="nb-card nav-card purple nb-btn-pressable" (click)="go('/settings')">
            <div class="nav-icon-wrap purple">
              <ion-icon name="settings"></ion-icon>
            </div>
            <span class="nav-title">Settings</span>
            <span class="nav-sub">Audio &amp; privacy</span>
          </button>

          <button type="button" class="nb-card nav-card coral nb-btn-pressable" (click)="go('/profile')">
            <div class="nav-icon-wrap coral">
              <ion-icon name="person"></ion-icon>
            </div>
            <span class="nav-title">Profile</span>
            <span class="nav-sub">Badge &amp; name</span>
          </button>
        </nav>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .ambient-orbs {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 0;
      }

      .orb {
        position: absolute;
        border-radius: 50%;
        filter: blur(42px);
        opacity: 0.38;
        animation: nbFloatOrb 9s ease-in-out infinite;
      }

      .orb-1 {
        width: 190px;
        height: 190px;
        top: -40px;
        left: -40px;
        background: #9b83e8;
      }

      .orb-2 {
        width: 170px;
        height: 170px;
        top: 18%;
        right: -50px;
        background: #ff6b8b;
        animation-delay: 2s;
      }

      .orb-3 {
        width: 210px;
        height: 210px;
        bottom: -60px;
        left: 20%;
        background: #2ec4b6;
        animation-delay: 4s;
      }

      .home-shell {
        position: relative;
        z-index: 1;
        min-height: 100%;
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding-top: calc(14px + env(safe-area-inset-top));
      }

      .home-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .topbar-actions {
        display: flex;
        gap: 8px;
      }

      .version-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: linear-gradient(135deg, rgba(117, 89, 217, 0.16), rgba(255, 107, 139, 0.16));
        color: var(--nb-primary);
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 800;
        border: 1px solid rgba(117, 89, 217, 0.18);
      }

      .icon-pill {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.9);
        background: rgba(255, 255, 255, 0.9);
        color: var(--nb-text);
        display: grid;
        place-items: center;
        font-size: 1.25rem;
        box-shadow: var(--nb-shadow-sm);
      }

      .splash-pill {
        color: var(--nb-coral);
      }

      .hero-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        padding: 4px 0;
      }

      .logo-interactive-btn {
        background: transparent;
        border: none;
        padding: 4px;
        cursor: pointer;
        transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);

        &.boing {
          transform: scale(1.1) rotate(-4deg);
        }
      }

      .showcase-strip {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .showcase-tile {
        width: 40px;
        height: 40px;
        border: none;
        border-radius: 12px;
        color: #ffffff;
        font-size: 0.9rem;
        font-weight: 900;
        box-shadow: 0 5px 12px rgba(57, 53, 47, 0.16);
        transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);

        &.popped {
          transform: translateY(-6px) scale(1.18) rotate(5deg);
        }
      }

      .summary-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .stat-tile {
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        border-top: 4px solid transparent;
      }

      .stat-tile.gold-accent {
        border-top-color: var(--nb-amber);
      }

      .stat-tile.purple-accent {
        border-top-color: var(--nb-primary);
      }

      .stat-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .stat-mini-icon {
        font-size: 1rem;
        &.gold {
          color: var(--nb-amber);
        }
        &.coral {
          color: var(--nb-coral);
        }
      }

      .stat-label {
        font-size: 0.74rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--nb-text-secondary);
      }

      .stat-value {
        font-size: 1.55rem;
        font-weight: 900;
        color: var(--nb-text);
      }

      .stat-value.accent {
        color: var(--nb-primary);
      }

      .target-bar {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: var(--nb-empty-tile);
        overflow: hidden;
        margin-top: 2px;
      }

      .target-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--nb-rainbow);
        transition: width 350ms ease;
      }

      .play-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .primary-play-btn {
        position: relative;
        overflow: hidden;
        width: 100%;
        min-height: 60px;
        border: none;
        border-radius: 18px;
        background: linear-gradient(135deg, #8b6ff0 0%, #7559d9 48%, #d654a7 100%);
        color: #ffffff;
        font-size: 1.16rem;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        box-shadow:
          0 6px 0 #593cb8,
          0 14px 28px rgba(117, 89, 217, 0.36);

        &:active {
          transform: translateY(3px) scale(0.98);
          box-shadow:
            0 2px 0 #593cb8,
            0 8px 16px rgba(117, 89, 217, 0.28);
        }
      }

      .btn-shimmer {
        position: absolute;
        inset: 0;
        width: 38%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent);
        animation: nbShimmer 2.8s ease-in-out infinite;
        pointer-events: none;
      }

      .secondary-new-btn {
        width: 100%;
        min-height: 46px;
        border: 1px solid rgba(117, 89, 217, 0.2);
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.9);
        color: var(--nb-primary);
        font-size: 0.95rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .nav-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .nav-card {
        padding: 14px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        text-align: left;
        border-left: 4px solid transparent;

        &.teal {
          border-left-color: var(--nb-mint);
        }
        &.amber {
          border-left-color: var(--nb-amber);
        }
        &.purple {
          border-left-color: var(--nb-primary);
        }
        &.coral {
          border-left-color: var(--nb-coral);
        }
      }

      .nav-icon-wrap {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        font-size: 1.2rem;
        color: #ffffff;

        &.teal {
          background: linear-gradient(135deg, #4fd1c5, #2ec4b6);
        }
        &.amber {
          background: linear-gradient(135deg, #ffc15e, #ff9f43);
        }
        &.purple {
          background: linear-gradient(135deg, #9b83e8, #7559d9);
        }
        &.coral {
          background: linear-gradient(135deg, #ff8da6, #ff6b8b);
        }
      }

      .nav-title {
        font-size: 0.98rem;
        font-weight: 800;
        color: var(--nb-text);
      }

      .nav-sub {
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--nb-text-secondary);
      }
    `,
  ],
})
export class HomePage implements OnInit {
  private readonly router = inject(Router);
  private readonly audio = inject(AudioService);
  private readonly loading = inject(LoadingService);
  readonly game = inject(GameService);
  readonly score = inject(ScoreService);
  readonly settings = inject(SettingsService);

  readonly logoPopping = signal<boolean>(false);
  readonly activeShowcaseTile = signal<number | null>(null);

  readonly showcaseTiles: ShowcaseTile[] = [
    { value: 2, gradient: 'linear-gradient(135deg, #ff9f43, #ff7b54)' },
    { value: 4, gradient: 'linear-gradient(135deg, #ff6b8b, #e84393)' },
    { value: 8, gradient: 'linear-gradient(135deg, #9b83e8, #7559d9)' },
    { value: 16, gradient: 'linear-gradient(135deg, #4ea8de, #3a86ff)' },
    { value: 32, gradient: 'linear-gradient(135deg, #2ec4b6, #16a085)' },
    { value: 64, gradient: 'linear-gradient(135deg, #f6c750, #d9822b)' },
  ];

  readonly nextChallengeTarget = computed(() => {
    const highest = Math.max(this.score.statistics().highestTile, this.game.highestTile());
    const milestones = [128, 256, 512, 1024, 2048, 4096];
    const next = milestones.find((m) => m > highest);
    return next ? `Tile ${next}` : 'Endless Bloom';
  });

  readonly targetProgressPercent = computed(() => {
    const highest = Math.max(2, this.score.statistics().highestTile, this.game.highestTile());
    const milestones = [128, 256, 512, 1024, 2048, 4096];
    const next = milestones.find((m) => m > highest) ?? 4096;
    return Math.min(100, Math.max(12, Math.round((Math.log2(highest) / Math.log2(next)) * 100)));
  });

  async ngOnInit(): Promise<void> {
    await this.game.init();
  }

  onLogoTap(): void {
    this.audio.playReward();
    this.logoPopping.set(true);
    setTimeout(() => this.logoPopping.set(false), 320);
  }

  onShowcaseTileTap(value: number): void {
    this.audio.playMerge(value);
    this.activeShowcaseTile.set(value);
    setTimeout(() => {
      if (this.activeShowcaseTile() === value) {
        this.activeShowcaseTile.set(null);
      }
    }, 260);
  }

  async onReplaySplash(): Promise<void> {
    this.audio.playClick();
    await this.router.navigate(['/splash']);
  }

  async onToggleSound(): Promise<void> {
    await this.settings.toggleSound();
    this.audio.playClick();
  }

  async onPlay(): Promise<void> {
    this.audio.playClick();
    await this.loading.withLoading(
      this.game.hasActiveGame() ? 'Resuming your bloom board...' : 'Planting your new board...',
      async () => {
        if (this.game.isGameOver()) {
          await this.game.startNewGame(false);
        }
        await this.router.navigate(['/game']);
      },
      380,
    );
  }

  async onNewGame(): Promise<void> {
    this.audio.playClick();
    await this.loading.withLoading(
      'Starting a fresh colorful board...',
      async () => {
        await this.game.startNewGame(false);
        await this.router.navigate(['/game']);
      },
      380,
    );
  }

  async go(path: string): Promise<void> {
    this.audio.playClick();
    await this.router.navigate([path]);
  }
}
