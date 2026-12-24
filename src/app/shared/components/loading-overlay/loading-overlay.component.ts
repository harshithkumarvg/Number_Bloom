import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loading-overlay',
  standalone: true,
  template: `
    @if (loading.isVisible()) {
      <div class="loading-backdrop" role="status" aria-live="polite" aria-label="Loading">
        <div class="loading-card">
          <div class="bloom-cluster" aria-hidden="true">
            <span class="mini-tile t1">2</span>
            <span class="mini-tile t2">4</span>
            <span class="mini-tile t3">8</span>
            <span class="mini-tile t4">16</span>
          </div>
          <p class="loading-text">{{ loading.message() }}</p>
          <div class="loading-dots" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .loading-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(57, 53, 47, 0.34);
        backdrop-filter: blur(8px);
        display: grid;
        place-items: center;
        z-index: 9999;
        animation: nbFadeBackdrop 180ms ease-out;
      }

      .loading-card {
        width: min(82vw, 290px);
        padding: 26px 22px 22px;
        border-radius: 26px;
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.96), rgba(250, 248, 241, 0.94));
        box-shadow: 0 22px 50px rgba(72, 46, 158, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        text-align: center;
      }

      .bloom-cluster {
        display: grid;
        grid-template-columns: repeat(2, 38px);
        gap: 8px;
      }

      .mini-tile {
        width: 38px;
        height: 38px;
        border-radius: 11px;
        display: grid;
        place-items: center;
        font-size: 1rem;
        font-weight: 900;
        color: #ffffff;
        box-shadow: 0 6px 14px rgba(57, 53, 47, 0.16);
        animation: nbTileHop 950ms ease-in-out infinite;
      }

      .mini-tile.t1 {
        background: linear-gradient(135deg, #ff9f43, #ff6b8b);
        animation-delay: 0ms;
      }

      .mini-tile.t2 {
        background: linear-gradient(135deg, #9b83e8, #7559d9);
        animation-delay: 140ms;
      }

      .mini-tile.t3 {
        background: linear-gradient(135deg, #2ec4b6, #4ea8de);
        animation-delay: 280ms;
      }

      .mini-tile.t4 {
        background: linear-gradient(135deg, #f6c750, #c752d6);
        animation-delay: 420ms;
      }

      .loading-text {
        margin: 0;
        font-size: 0.96rem;
        font-weight: 800;
        background: var(--nb-rainbow);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .loading-dots {
        display: flex;
        gap: 6px;

        span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--nb-primary);
          animation: nbDotPulse 1s ease-in-out infinite;

          &:nth-child(2) {
            background: var(--nb-coral);
            animation-delay: 180ms;
          }

          &:nth-child(3) {
            background: var(--nb-mint);
            animation-delay: 360ms;
          }
        }
      }

      @keyframes nbTileHop {
        0%,
        100% {
          transform: translateY(0) scale(1);
        }
        45% {
          transform: translateY(-7px) scale(1.08);
        }
      }

      @keyframes nbDotPulse {
        0%,
        100% {
          opacity: 0.3;
          transform: scale(0.8);
        }
        50% {
          opacity: 1;
          transform: scale(1.2);
        }
      }

      @keyframes nbFadeBackdrop {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
    `,
  ],
})
export class LoadingOverlayComponent {
  readonly loading = inject(LoadingService);
}
