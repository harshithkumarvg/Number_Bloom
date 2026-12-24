import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { AudioService } from '../../core/services/audio.service';
import { GameService } from '../../core/services/game.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

interface FloatingTile {
  value: number;
  left: string;
  delay: string;
  duration: string;
  gradient: string;
}

@Component({
  selector: 'app-splash',
  standalone: true,
  imports: [IonContent, IonIcon, BrandLogoComponent],
  template: `
    <ion-content [fullscreen]="true" [scrollY]="false">
      <div class="splash-canvas" (click)="onEnterTap()">
        <div class="floating-tiles" aria-hidden="true">
          @for (tile of floatingTiles; track tile.value) {
            <span
              class="float-tile"
              [style.left]="tile.left"
              [style.animation-delay]="tile.delay"
              [style.animation-duration]="tile.duration"
              [style.background]="tile.gradient"
            >
              {{ tile.value }}
            </span>
          }
        </div>

        <div class="hero-card">
          <div class="halo-ring outer" aria-hidden="true"></div>
          <div class="halo-ring inner" aria-hidden="true"></div>

          <app-brand-logo [animated]="true" [showText]="false" />

          <h1 class="splash-title">Number Bloom</h1>
          <p class="splash-tagline">Slide, merge &amp; watch numbers blossom</p>
        </div>

        <div class="loader-panel" role="progressbar" [attr.aria-valuenow]="progress()" aria-valuemin="0" aria-valuemax="100">
          <div class="loader-meta">
            <span class="stage-label">{{ stageLabel() }}</span>
            <strong class="stage-percent">{{ progress() }}%</strong>
          </div>

          <div class="loader-track">
            <div class="loader-fill" [style.width.%]="progress()">
              <span class="loader-glow"></span>
            </div>
          </div>

          <span class="tap-hint" [class.visible]="isReady()">
            <ion-icon name="sparkles"></ion-icon>
            Tap anywhere to jump in
          </span>
        </div>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .splash-canvas {
        position: relative;
        min-height: 100%;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: calc(48px + env(safe-area-inset-top)) 24px calc(44px + env(safe-area-inset-bottom));
        background: linear-gradient(150deg, #5d3fd3 0%, #8b5cf6 36%, #e85d99 74%, #ff9f43 100%);
        overflow: hidden;
        cursor: pointer;
      }

      .floating-tiles {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }

      .float-tile {
        position: absolute;
        bottom: -70px;
        width: 52px;
        height: 52px;
        border-radius: 15px;
        display: grid;
        place-items: center;
        font-size: 1.15rem;
        font-weight: 900;
        color: #ffffff;
        opacity: 0.28;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
        border: 1px solid rgba(255, 255, 255, 0.35);
        animation: nbSplashFloat 7.5s linear infinite;
      }

      .hero-card {
        position: relative;
        margin-top: auto;
        margin-bottom: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 14px;
        z-index: 2;
      }

      .halo-ring {
        position: absolute;
        top: -22px;
        border-radius: 50%;
        border: 2px dashed rgba(255, 255, 255, 0.3);
        pointer-events: none;
      }

      .halo-ring.outer {
        width: 144px;
        height: 144px;
        animation: nbSpinSlow 14s linear infinite;
      }

      .halo-ring.inner {
        top: -10px;
        width: 120px;
        height: 120px;
        border-style: solid;
        border-color: rgba(255, 255, 255, 0.22);
        animation: nbSpinSlow 10s linear infinite reverse;
      }

      .splash-title {
        margin: 8px 0 0;
        font-size: 2.3rem;
        font-weight: 900;
        letter-spacing: -0.03em;
        color: #ffffff;
        text-shadow: 0 6px 20px rgba(45, 20, 95, 0.35);
      }

      .splash-tagline {
        margin: 0;
        font-size: 0.98rem;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.92);
      }

      .loader-panel {
        width: min(88vw, 340px);
        padding: 16px 18px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.18);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.32);
        display: flex;
        flex-direction: column;
        gap: 10px;
        z-index: 2;
      }

      .loader-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #ffffff;
      }

      .stage-label {
        font-size: 0.82rem;
        font-weight: 700;
      }

      .stage-percent {
        font-size: 0.88rem;
        font-weight: 900;
      }

      .loader-track {
        width: 100%;
        height: 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.26);
        overflow: hidden;
      }

      .loader-fill {
        position: relative;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #ffe066 0%, #4ecdc4 52%, #ffffff 100%);
        transition: width 120ms ease-out;
        overflow: hidden;
      }

      .loader-glow {
        position: absolute;
        inset: 0;
        width: 45%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.75), transparent);
        animation: nbShimmer 1.2s ease-in-out infinite;
      }

      .tap-hint {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        font-size: 0.78rem;
        font-weight: 800;
        color: #ffffff;
        opacity: 0;
        transition: opacity 220ms ease;

        &.visible {
          opacity: 0.95;
        }
      }

      @keyframes nbSplashFloat {
        0% {
          transform: translateY(0) rotate(0deg) scale(0.9);
          opacity: 0;
        }
        15% {
          opacity: 0.3;
        }
        85% {
          opacity: 0.26;
        }
        100% {
          transform: translateY(-110vh) rotate(28deg) scale(1.08);
          opacity: 0;
        }
      }
    `,
  ],
})
export class SplashPage implements OnInit, OnDestroy {
  private readonly game = inject(GameService);
  private readonly audio = inject(AudioService);
  private readonly router = inject(Router);

  readonly progress = signal<number>(12);
  readonly isReady = signal<boolean>(false);

  readonly stageLabel = computed(() => {
    const pct = this.progress();
    if (pct < 38) {
      return 'Planting number seeds...';
    }
    if (pct < 72) {
      return 'Mixing bloom colors...';
    }
    if (pct < 98) {
      return 'Tuning chime harmonies...';
    }
    return 'Ready to bloom!';
  });

  readonly floatingTiles: FloatingTile[] = [
    { value: 2, left: '8%', delay: '0s', duration: '7.5s', gradient: 'linear-gradient(135deg, #ffe066, #ff9f43)' },
    { value: 4, left: '24%', delay: '1.6s', duration: '8.5s', gradient: 'linear-gradient(135deg, #ff6b8b, #e84393)' },
    { value: 8, left: '44%', delay: '0.7s', duration: '6.8s', gradient: 'linear-gradient(135deg, #2ec4b6, #4ea8de)' },
    { value: 16, left: '66%', delay: '2.2s', duration: '8.2s', gradient: 'linear-gradient(135deg, #9b83e8, #7559d9)' },
    { value: 32, left: '82%', delay: '1.1s', duration: '7.1s', gradient: 'linear-gradient(135deg, #4b9b72, #2ec4b6)' },
    { value: 64, left: '54%', delay: '3.2s', duration: '9.0s', gradient: 'linear-gradient(135deg, #f6c750, #ff6b8b)' },
  ];

  private progressTimer: ReturnType<typeof setInterval> | null = null;
  private autoAdvanceTimer: ReturnType<typeof setTimeout> | null = null;
  private navigated = false;

  async ngOnInit(): Promise<void> {
    this.progressTimer = setInterval(() => {
      this.progress.update((value) => {
        if (value >= 94 && !this.isReady()) {
          return 94;
        }
        return Math.min(100, value + 6);
      });
    }, 95);

    const minReveal = new Promise((resolve) => setTimeout(resolve, 1450));
    await Promise.all([this.game.init(), minReveal]);

    this.isReady.set(true);
    this.progress.set(100);
    if (this.progressTimer !== null) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }

    this.autoAdvanceTimer = setTimeout(() => {
      void this.navigateHome();
    }, 450);
  }

  onEnterTap(): void {
    if (!this.isReady()) {
      return;
    }
    this.audio.playClick();
    void this.navigateHome();
  }

  ngOnDestroy(): void {
    if (this.progressTimer !== null) {
      clearInterval(this.progressTimer);
    }
    if (this.autoAdvanceTimer !== null) {
      clearTimeout(this.autoAdvanceTimer);
    }
  }

  private async navigateHome(): Promise<void> {
    if (this.navigated) {
      return;
    }
    this.navigated = true;
    await this.router.navigate(['/home'], { replaceUrl: true });
  }
}
