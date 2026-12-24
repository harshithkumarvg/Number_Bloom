import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, IonContent, IonIcon, ToastController } from '@ionic/angular';
import { AdsService } from '../../core/services/ads.service';
import { AudioService } from '../../core/services/audio.service';
import { GameService } from '../../core/services/game.service';
import { LoadingService } from '../../core/services/loading.service';
import type { Direction } from '../../core/models/tile.model';
import { BannerAdSlotComponent } from '../../shared/components/banner-ad-slot/banner-ad-slot.component';
import { TileBoardComponent } from '../../shared/components/tile-board/tile-board.component';
import { GameOverModalComponent } from './components/game-over-modal.component';
import { PauseModalComponent } from './components/pause-modal.component';

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  delay: string;
  driftX: string;
}

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [
    IonContent,
    IonIcon,
    TileBoardComponent,
    BannerAdSlotComponent,
    PauseModalComponent,
    GameOverModalComponent,
  ],
  template: `
    <ion-content [fullscreen]="true" [scrollY]="false">
      @if (confettiActive()) {
        <div class="confetti-layer" aria-hidden="true">
          @for (piece of confettiPieces; track piece.id) {
            <span
              class="confetti-piece"
              [style.left]="piece.left"
              [style.background]="piece.color"
              [style.animation-delay]="piece.delay"
              [style.--drift-x]="piece.driftX"
            ></span>
          }
        </div>
      }

      <div class="game-layout">
        <div class="game-main">
          <header class="game-header">
            <button
              type="button"
              class="hdr-icon-btn nb-btn-pressable"
              (click)="onHome()"
              aria-label="Go to home"
            >
              <ion-icon name="home"></ion-icon>
            </button>

            <h1 class="game-title">Number Bloom</h1>

            <button
              type="button"
              class="hdr-icon-btn pause-btn nb-btn-pressable"
              (click)="onPause()"
              aria-label="Pause game"
            >
              <ion-icon name="pause"></ion-icon>
            </button>
          </header>

          <section class="scores-and-actions">
            <div class="score-cards">
              <div class="score-pill score-tint">
                <span class="pill-label">Score</span>
                <strong class="pill-value">{{ game.score() }}</strong>
                @if (floatingDelta() > 0) {
                  <span class="floating-delta">+{{ floatingDelta() }}</span>
                }
              </div>

              <div class="score-pill best-tint" [class.record-glow]="game.isNewRecord()">
                <span class="pill-label">Best</span>
                <strong class="pill-value best">{{ game.bestScore() }}</strong>
              </div>
            </div>

            <div class="milestone-strip">
              <div class="milestone-meta">
                <span>Top Tile: <strong>{{ game.highestTile() || 2 }}</strong></span>
                <span>Goal: <strong>{{ nextMilestone() }}</strong></span>
              </div>
              <div class="milestone-track">
                <div class="milestone-fill" [style.width.%]="milestonePercent()"></div>
              </div>
            </div>

            <div class="action-buttons">
              <button
                type="button"
                class="ctrl-btn undo-btn nb-btn-pressable"
                [disabled]="!game.hasSnapshot() || rewardLoading()"
                (click)="onUndo()"
                aria-label="Undo last move"
              >
                <ion-icon [name]="game.canUndoFree() ? 'arrow-undo' : 'film'"></ion-icon>
                <span>Undo</span>
                <span class="undo-tag">
                  {{ game.canUndoFree() ? game.freeUndosRemaining() : 'Ad' }}
                </span>
              </button>

              <button
                type="button"
                class="ctrl-btn primary nb-btn-pressable"
                (click)="onRestartPrompt()"
                aria-label="Restart game"
              >
                <ion-icon name="refresh"></ion-icon>
                <span>Restart</span>
              </button>
            </div>
          </section>

          <section class="board-stage">
            @if (comboBanner()) {
              <div class="combo-pill" role="status">{{ comboBanner() }}</div>
            }
            <app-tile-board
              [tiles]="game.tiles()"
              [shakeTrigger]="shakeCount()"
              (directionSwipe)="onMove($event)"
            />
          </section>

          <p class="game-hint">Swipe anywhere on the board or use arrow keys to merge matching numbers.</p>
        </div>

        <app-banner-ad-slot />
      </div>

      @if (game.isPaused()) {
        <app-pause-modal
          (resume)="onResume()"
          (restart)="onRestartFromModal()"
          (goHome)="onHome()"
        />
      }

      @if (game.isGameOver()) {
        <app-game-over-modal
          [finalScore]="game.score()"
          [bestScore]="game.bestScore()"
          [highestTile]="game.highestTile()"
          [isNewRecord]="game.isNewRecord()"
          [canSecondChance]="game.hasSnapshot()"
          [rewardLoading]="rewardLoading()"
          (secondChance)="onSecondChance()"
          (playAgain)="onPlayAgain()"
          (goHome)="onHome()"
        />
      }
    </ion-content>
  `,
  styles: [
    `
      .confetti-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 200;
      }

      .confetti-piece {
        position: absolute;
        top: 12%;
        width: 10px;
        height: 14px;
        border-radius: 3px;
        animation: nbConfettiFall 1.35s cubic-bezier(0.2, 0.8, 0.4, 1) forwards;
      }

      .game-layout {
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding-top: env(safe-area-inset-top);
      }

      .game-main {
        flex: 1;
        width: 100%;
        max-width: 480px;
        margin: 0 auto;
        padding: 8px 16px 4px;
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        gap: 6px;
      }

      .game-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .game-title {
        margin: 0;
        font-size: 1.42rem;
        font-weight: 900;
        letter-spacing: -0.02em;
        background: var(--nb-rainbow);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .hdr-icon-btn {
        width: 42px;
        height: 42px;
        border-radius: 13px;
        border: 1px solid rgba(255, 255, 255, 0.9);
        background: rgba(255, 255, 255, 0.92);
        color: var(--nb-primary);
        display: grid;
        place-items: center;
        font-size: 1.2rem;
        box-shadow: var(--nb-shadow-sm);
      }

      .pause-btn {
        color: var(--nb-coral);
      }

      .scores-and-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .score-cards {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .score-pill {
        position: relative;
        background: rgba(255, 255, 255, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.9);
        border-radius: 16px;
        padding: 8px 14px;
        box-shadow: var(--nb-shadow-sm);
        display: flex;
        flex-direction: column;
        align-items: center;
        border-bottom: 3px solid transparent;
      }

      .score-tint {
        border-bottom-color: var(--nb-coral);
      }

      .best-tint {
        border-bottom-color: var(--nb-primary);
      }

      .score-pill.record-glow {
        border-bottom-color: var(--nb-mint);
        box-shadow: 0 6px 18px rgba(46, 196, 182, 0.28);
      }

      .pill-label {
        font-size: 0.68rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--nb-text-secondary);
      }

      .pill-value {
        font-size: 1.38rem;
        font-weight: 900;
        color: var(--nb-text);
      }

      .pill-value.best {
        color: var(--nb-primary);
      }

      .floating-delta {
        position: absolute;
        top: 6px;
        right: 10px;
        font-size: 0.82rem;
        font-weight: 900;
        color: var(--nb-mint);
        animation: nbDeltaPop 650ms ease-out forwards;
      }

      .milestone-strip {
        background: rgba(255, 255, 255, 0.85);
        border-radius: 12px;
        padding: 6px 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        box-shadow: var(--nb-shadow-sm);
      }

      .milestone-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--nb-text-secondary);

        strong {
          color: var(--nb-primary);
          font-weight: 900;
        }
      }

      .milestone-track {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: var(--nb-empty-tile);
        overflow: hidden;
      }

      .milestone-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--nb-rainbow);
        transition: width 260ms ease-out;
      }

      .action-buttons {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .ctrl-btn {
        min-height: 42px;
        border-radius: 13px;
        border: 1px solid rgba(117, 89, 217, 0.16);
        background: rgba(255, 255, 255, 0.94);
        color: var(--nb-text);
        font-size: 0.9rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        box-shadow: var(--nb-shadow-sm);
      }

      .ctrl-btn.primary {
        border: none;
        background: linear-gradient(135deg, #8b6ff0, #7559d9, #d654a7);
        color: #ffffff;
        box-shadow: var(--nb-shadow-purple);
      }

      .undo-tag {
        padding: 1px 7px;
        border-radius: 999px;
        background: rgba(255, 159, 67, 0.18);
        color: #d97214;
        font-size: 0.7rem;
        font-weight: 900;
      }

      .board-stage {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .combo-pill {
        position: absolute;
        top: -14px;
        z-index: 20;
        padding: 5px 14px;
        border-radius: 999px;
        background: var(--nb-rainbow);
        color: #ffffff;
        font-size: 0.8rem;
        font-weight: 900;
        box-shadow: 0 8px 20px rgba(117, 89, 217, 0.34);
        animation: nbBounceIn 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .game-hint {
        margin: 0;
        text-align: center;
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--nb-text-secondary);
      }

      @keyframes nbDeltaPop {
        0% {
          opacity: 1;
          transform: translateY(4px) scale(0.95);
        }
        100% {
          opacity: 0;
          transform: translateY(-12px) scale(1.1);
        }
      }
    `,
  ],
})
export class GamePage implements OnInit, OnDestroy {
  readonly game = inject(GameService);
  private readonly router = inject(Router);
  private readonly ads = inject(AdsService);
  private readonly audio = inject(AudioService);
  private readonly loading = inject(LoadingService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly floatingDelta = signal<number>(0);
  readonly rewardLoading = signal<boolean>(false);
  readonly shakeCount = signal<number>(0);
  readonly comboBanner = signal<string>('');
  readonly confettiActive = signal<boolean>(false);

  readonly nextMilestone = computed(() => {
    const highest = Math.max(2, this.game.highestTile());
    const milestones = [64, 128, 256, 512, 1024, 2048, 4096];
    return milestones.find((m) => m > highest) ?? 8192;
  });

  readonly milestonePercent = computed(() => {
    const highest = Math.max(2, this.game.highestTile());
    const target = this.nextMilestone();
    return Math.min(100, Math.max(10, Math.round((Math.log2(highest) / Math.log2(target)) * 100)));
  });

  readonly confettiPieces: ConfettiPiece[] = Array.from({ length: 18 }, (_, i) => {
    const colors = ['#7559d9', '#ff6b8b', '#ff9f43', '#2ec4b6', '#4ea8de', '#f6c750'];
    const drift = ((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 14)).toString() + 'px';
    return {
      id: i,
      left: `${6 + i * 5}%`,
      color: colors[i % colors.length],
      delay: `${(i % 6) * 55}ms`,
      driftX: drift,
    };
  });

  private deltaTimer: ReturnType<typeof setTimeout> | null = null;
  private comboTimer: ReturnType<typeof setTimeout> | null = null;
  private confettiTimer: ReturnType<typeof setTimeout> | null = null;
  private isMoving = false;
  private celebratedHighest = 0;

  async ngOnInit(): Promise<void> {
    await this.game.init();
    this.celebratedHighest = Math.max(64, this.game.highestTile());
    this.game.beginSessionTimer();
    this.audio.syncMusicState();
    void this.ads.showBanner();
  }

  ionViewDidEnter(): void {
    this.game.beginSessionTimer();
    this.audio.syncMusicState();
    void this.ads.showBanner();
  }

  ionViewWillLeave(): void {
    void this.game.flushPlayTime();
    this.audio.stopMusic();
    void this.ads.hideBanner();
  }

  ngOnDestroy(): void {
    if (this.deltaTimer !== null) {
      clearTimeout(this.deltaTimer);
    }
    if (this.comboTimer !== null) {
      clearTimeout(this.comboTimer);
    }
    if (this.confettiTimer !== null) {
      clearTimeout(this.confettiTimer);
    }
    void this.game.flushPlayTime();
    this.audio.stopMusic();
    void this.ads.hideBanner();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const keyMap: Record<string, Direction> = {
      ArrowLeft: 'left',
      KeyA: 'left',
      ArrowRight: 'right',
      KeyD: 'right',
      ArrowUp: 'up',
      KeyW: 'up',
      ArrowDown: 'down',
      KeyS: 'down',
    };

    const direction = keyMap[event.code] ?? keyMap[event.key];
    if (direction) {
      event.preventDefault();
      void this.onMove(direction);
      return;
    }

    if (event.key === 'Escape') {
      if (this.game.isPaused()) {
        this.onResume();
      } else if (!this.game.isGameOver()) {
        this.onPause();
      }
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      void this.onUndo();
    }
  }

  async onMove(direction: Direction): Promise<void> {
    if (this.isMoving || this.game.isPaused() || this.game.isGameOver()) {
      return;
    }
    this.isMoving = true;
    try {
      const prevRecord = this.game.isNewRecord();
      const prevMerges = this.game.merges();
      const moved = await this.game.move(direction);
      if (!moved) {
        this.shakeCount.update((c) => c + 1);
        return;
      }

      const delta = this.game.lastScoreDelta();
      if (delta > 0) {
        this.showScoreDelta(delta);
      }

      const mergeGain = this.game.merges() - prevMerges;
      const highest = this.game.highestTile();
      if (!prevRecord && this.game.isNewRecord()) {
        this.showCombo('New Best Score! 🏆');
        this.triggerConfetti();
      } else if (highest > this.celebratedHighest && highest >= 128) {
        this.celebratedHighest = highest;
        this.showCombo(`Tile ${highest} Unlocked! ✨`);
        this.triggerConfetti();
      } else if (mergeGain >= 3) {
        this.showCombo('Mega Bloom Combo! 🔥');
      } else if (mergeGain === 2) {
        this.showCombo('Double Bloom! ✨');
      }
    } finally {
      this.isMoving = false;
    }
  }

  async onUndo(): Promise<void> {
    if (!this.game.hasSnapshot()) {
      return;
    }

    if (this.game.canUndoFree()) {
      await this.game.undo();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Extra Undo',
      message: 'Watch a short rewarded video to undo your last move?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Watch Ad',
          handler: () => {
            void this.executeRewardedUndo();
          },
        },
      ],
    });
    await alert.present();
  }

  async onSecondChance(): Promise<void> {
    await this.executeRewardedUndo();
  }

  async onRestartPrompt(): Promise<void> {
    this.audio.playClick();
    if (this.game.moves() === 0 || this.game.isGameOver()) {
      await this.restartWithLoader();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Restart Game?',
      message: 'Your current board progress will reset, while your best score stays saved.',
      buttons: [
        { text: 'Keep Playing', role: 'cancel' },
        {
          text: 'Restart',
          role: 'destructive',
          handler: () => {
            void this.restartWithLoader();
          },
        },
      ],
    });
    await alert.present();
  }

  onPause(): void {
    this.audio.playClick();
    this.game.pause();
  }

  onResume(): void {
    this.audio.playClick();
    this.game.resume();
  }

  async onRestartFromModal(): Promise<void> {
    this.audio.playClick();
    await this.restartWithLoader();
  }

  async onPlayAgain(): Promise<void> {
    this.audio.playClick();
    await this.ads.showInterstitialIfEligible();
    await this.restartWithLoader();
  }

  async onHome(): Promise<void> {
    this.audio.playClick();
    if (this.game.isPaused()) {
      this.game.resume();
    }
    await this.ads.hideBanner();
    await this.router.navigate(['/home']);
  }

  private async restartWithLoader(): Promise<void> {
    await this.loading.withLoading(
      'Planting fresh number tiles...',
      async () => {
        await this.game.startNewGame(false);
        this.celebratedHighest = 64;
      },
      320,
    );
  }

  private async executeRewardedUndo(): Promise<void> {
    this.rewardLoading.set(true);
    try {
      const outcome = await this.loading.withLoading(
        'Preparing rewarded undo...',
        () => this.game.undoWithRewardedAd(),
        320,
      );
      if (!outcome.success && outcome.error) {
        await this.presentToast(outcome.error);
      }
    } finally {
      this.rewardLoading.set(false);
    }
  }

  private showScoreDelta(delta: number): void {
    if (this.deltaTimer !== null) {
      clearTimeout(this.deltaTimer);
    }
    this.floatingDelta.set(0);
    setTimeout(() => this.floatingDelta.set(delta), 0);
    this.deltaTimer = setTimeout(() => {
      this.floatingDelta.set(0);
    }, 650);
  }

  private showCombo(label: string): void {
    if (this.comboTimer !== null) {
      clearTimeout(this.comboTimer);
    }
    this.comboBanner.set('');
    setTimeout(() => this.comboBanner.set(label), 0);
    this.comboTimer = setTimeout(() => {
      this.comboBanner.set('');
    }, 1350);
  }

  private triggerConfetti(): void {
    if (this.confettiTimer !== null) {
      clearTimeout(this.confettiTimer);
    }
    this.confettiActive.set(false);
    setTimeout(() => this.confettiActive.set(true), 0);
    this.confettiTimer = setTimeout(() => {
      this.confettiActive.set(false);
    }, 1450);
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2400,
      position: 'top',
    });
    await toast.present();
  }
}
