import { Component, EventEmitter, Output, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-game-over-modal',
  standalone: true,
  imports: [IonIcon],
  template: `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Game over">
      <div class="nb-card modal-card" [class.record-theme]="isNewRecord()">
        @if (isNewRecord()) {
          <div class="record-banner">
            <ion-icon name="sparkles"></ion-icon>
            <span>New Personal Record!</span>
          </div>
        }

        <div class="modal-header">
          <h2>{{ isNewRecord() ? 'Brilliant Bloom!' : 'Game Over' }}</h2>
          <p>No more moves available on the board.</p>
        </div>

        <div class="score-summary">
          <div class="score-box coral-box">
            <span class="label">Final Score</span>
            <strong>{{ finalScore() }}</strong>
          </div>
          <div class="score-box purple-box">
            <span class="label">Best Score</span>
            <strong class="best">{{ bestScore() }}</strong>
          </div>
        </div>

        <div class="highest-chip">
          <span>Highest Tile Reached:</span>
          <strong class="tile-badge">{{ highestTile() }}</strong>
        </div>

        <div class="modal-actions">
          @if (canSecondChance()) {
            <button
              type="button"
              class="btn-reward nb-btn-pressable"
              [disabled]="rewardLoading()"
              (click)="secondChance.emit()"
            >
              <ion-icon name="film"></ion-icon>
              <span>{{ rewardLoading() ? 'Loading Video...' : 'Second Chance (Watch Ad)' }}</span>
            </button>
          }

          <button type="button" class="btn-primary nb-btn-pressable" (click)="playAgain.emit()">
            <ion-icon name="refresh"></ion-icon>
            <span>Play Again</span>
          </button>

          <button type="button" class="btn-ghost nb-btn-pressable" (click)="goHome.emit()">
            <ion-icon name="home"></ion-icon>
            <span>Home</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .overlay-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(57, 53, 47, 0.52);
        backdrop-filter: blur(6px);
        display: grid;
        place-items: center;
        padding: 20px;
        z-index: 110;
        animation: nbPopIn 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .modal-card {
        width: min(92vw, 370px);
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        text-align: center;
        border-top: 5px solid var(--nb-primary);

        &.record-theme {
          border-top-color: var(--nb-mint);
          box-shadow: 0 20px 44px rgba(46, 196, 182, 0.28);
        }
      }

      .record-banner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 0 auto;
        padding: 6px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(46, 196, 182, 0.18), rgba(246, 199, 80, 0.24));
        color: #16857b;
        font-size: 0.84rem;
        font-weight: 900;
        animation: nbRecordPulse 1.6s ease-in-out infinite;
      }

      .modal-header {
        h2 {
          margin: 0 0 4px;
          font-size: 1.75rem;
          font-weight: 900;
          background: var(--nb-rainbow);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        p {
          margin: 0;
          font-size: 0.9rem;
          color: var(--nb-text-secondary);
        }
      }

      .score-summary {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .score-box {
        background: var(--nb-bg);
        border-radius: 14px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        border-bottom: 3px solid transparent;

        &.coral-box {
          border-bottom-color: var(--nb-coral);
        }

        &.purple-box {
          border-bottom-color: var(--nb-primary);
        }

        .label {
          font-size: 0.72rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--nb-text-secondary);
        }

        strong {
          font-size: 1.48rem;
          font-weight: 900;
          color: var(--nb-text);
        }

        strong.best {
          color: var(--nb-primary);
        }
      }

      .highest-chip {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 0.88rem;
        color: var(--nb-text-secondary);

        .tile-badge {
          padding: 3px 10px;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff9f43, #ff6b8b);
          color: #ffffff;
          font-weight: 900;
        }
      }

      .modal-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .btn-reward,
      .btn-primary,
      .btn-ghost {
        min-height: 48px;
        border-radius: 14px;
        font-size: 0.98rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .btn-reward {
        border: none;
        background: linear-gradient(135deg, #43dfd1, #2ec4b6);
        color: #ffffff;
        box-shadow: 0 8px 20px rgba(46, 196, 182, 0.3);
      }

      .btn-primary {
        border: none;
        background: linear-gradient(135deg, #8b6ff0, #7559d9, #d654a7);
        color: #ffffff;
        box-shadow: var(--nb-shadow-purple);
      }

      .btn-ghost {
        border: none;
        background: transparent;
        color: var(--nb-text-secondary);
      }

      @keyframes nbPopIn {
        from {
          opacity: 0;
          transform: scale(0.94);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes nbRecordPulse {
        0%,
        100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.04);
        }
      }
    `,
  ],
})
export class GameOverModalComponent {
  readonly finalScore = input.required<number>();
  readonly bestScore = input.required<number>();
  readonly highestTile = input.required<number>();
  readonly isNewRecord = input<boolean>(false);
  readonly canSecondChance = input<boolean>(false);
  readonly rewardLoading = input<boolean>(false);

  @Output() readonly secondChance = new EventEmitter<void>();
  @Output() readonly playAgain = new EventEmitter<void>();
  @Output() readonly goHome = new EventEmitter<void>();
}
