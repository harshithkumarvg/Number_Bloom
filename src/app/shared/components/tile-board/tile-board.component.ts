import { Component, effect, input, output, signal } from '@angular/core';
import type { Direction, Tile } from '../../../core/models/tile.model';
import { SwipeDirective } from '../../directives/swipe.directive';

@Component({
  selector: 'app-tile-board',
  standalone: true,
  imports: [SwipeDirective],
  template: `
    <div
      class="board-frame"
      [class.is-shaking]="isShaking()"
      appSwipe
      (swipe)="directionSwipe.emit($event)"
      role="region"
      aria-label="4 by 4 number puzzle board"
    >
      <div class="board-inner">
        <div class="grid-cells" aria-hidden="true">
          @for (cell of backgroundCells; track cell) {
            <div class="empty-cell"></div>
          }
        </div>

        <div class="tiles-layer">
          @for (tile of tiles(); track tile.id) {
            <div
              class="tile-item"
              [style.--row]="tile.row"
              [style.--col]="tile.col"
              [style.z-index]="tile.isMerged ? 3 : 2"
            >
              <div
                class="tile-face"
                [class]="getTileClasses(tile)"
                [attr.aria-label]="'Tile ' + tile.value"
              >
                <span>{{ tile.value }}</span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .board-frame {
        --board-gap: clamp(8px, 2.2vw, 12px);
        width: min(92vw, 420px, 48vh);
        aspect-ratio: 1 / 1;
        padding: var(--board-gap);
        background: linear-gradient(155deg, #c7b8a8 0%, #b4a595 100%);
        border-radius: 22px;
        box-shadow:
          0 14px 32px rgba(72, 54, 120, 0.16),
          inset 0 2px 0 rgba(255, 255, 255, 0.45);
        position: relative;
        margin: 0 auto;
        touch-action: none;
      }

      .board-frame.is-shaking {
        animation: nbShakeX 280ms ease-in-out;
      }

      .board-inner {
        position: relative;
        width: 100%;
        height: 100%;
      }

      .grid-cells {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        grid-template-rows: repeat(4, 1fr);
        gap: var(--board-gap);
        width: 100%;
        height: 100%;
      }

      .empty-cell {
        background: rgba(246, 240, 230, 0.72);
        border-radius: 14px;
        box-shadow: inset 0 2px 5px rgba(57, 53, 47, 0.08);
      }

      .tiles-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }

      .tile-item {
        position: absolute;
        top: 0;
        left: 0;
        width: calc((100% - 3 * var(--board-gap)) / 4);
        height: calc((100% - 3 * var(--board-gap)) / 4);
        transform: translate3d(
          calc(var(--col) * (100% + var(--board-gap))),
          calc(var(--row) * (100% + var(--board-gap))),
          0
        );
        transition: transform 125ms cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }

      .tile-face {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        letter-spacing: -0.02em;
        box-shadow:
          0 4px 10px rgba(57, 53, 47, 0.16),
          inset 0 2px 0 rgba(255, 255, 255, 0.42);
        font-size: clamp(1.55rem, 6.2vw, 2.25rem);
      }

      .tile-face.is-new {
        animation: nbTileSpawn 190ms cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .tile-face.is-merged {
        animation: nbTileMerge 230ms cubic-bezier(0.34, 1.56, 0.64, 1);

        &::after {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 16px;
          border: 3px solid rgba(255, 255, 255, 0.85);
          animation: nbBloomRing 340ms ease-out forwards;
          pointer-events: none;
        }
      }

      .tile-face.digits-3 {
        font-size: clamp(1.3rem, 5.2vw, 1.9rem);
      }

      .tile-face.digits-4 {
        font-size: clamp(1.05rem, 4.2vw, 1.55rem);
      }

      .tile-face.digits-5 {
        font-size: clamp(0.9rem, 3.5vw, 1.25rem);
      }

      /* Vibrant Number Bloom Rainbow-Botanical Palette */
      .tile-2 {
        background: linear-gradient(145deg, #fff9ec, #f9e9c8);
        color: #5b4938;
      }
      .tile-4 {
        background: linear-gradient(145deg, #ffe3c4, #ffc491);
        color: #5a3418;
      }
      .tile-8 {
        background: linear-gradient(145deg, #ffae70, #ff7b54);
        color: #ffffff;
      }
      .tile-16 {
        background: linear-gradient(145deg, #ff85a1, #ff527b);
        color: #ffffff;
      }
      .tile-32 {
        background: linear-gradient(145deg, #d86ce6, #a845d1);
        color: #ffffff;
      }
      .tile-64 {
        background: linear-gradient(145deg, #987ef5, #6c47ff);
        color: #ffffff;
      }
      .tile-128 {
        background: linear-gradient(145deg, #5cc2f2, #3185e6);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(49, 133, 230, 0.34);
      }
      .tile-256 {
        background: linear-gradient(145deg, #43dfd1, #19a89d);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(25, 168, 157, 0.35);
      }
      .tile-512 {
        background: linear-gradient(145deg, #6bd98e, #2f9e62);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(47, 158, 98, 0.35);
      }
      .tile-1024 {
        background: linear-gradient(145deg, #ffd44d, #f58822);
        color: #ffffff;
        box-shadow: 0 8px 20px rgba(245, 136, 34, 0.4);
      }
      .tile-2048 {
        background: linear-gradient(135deg, #ffde59 0%, #ff6b8b 50%, #7559d9 100%);
        color: #ffffff;
        box-shadow: 0 8px 24px rgba(117, 89, 217, 0.48);
      }
      .tile-super {
        background: linear-gradient(135deg, #2d2640 0%, #7559d9 52%, #2ec4b6 100%);
        color: #faf8f1;
        box-shadow: 0 8px 24px rgba(45, 38, 64, 0.42);
      }

      @keyframes nbTileSpawn {
        0% {
          opacity: 0.25;
          transform: scale(0.32);
        }
        100% {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes nbTileMerge {
        0% {
          transform: scale(0.9);
        }
        50% {
          transform: scale(1.16);
        }
        100% {
          transform: scale(1);
        }
      }
    `,
  ],
})
export class TileBoardComponent {
  readonly tiles = input.required<readonly Tile[]>();
  readonly shakeTrigger = input<number>(0);
  readonly directionSwipe = output<Direction>();

  readonly backgroundCells = Array.from({ length: 16 }, (_, idx) => idx);
  readonly isShaking = signal<boolean>(false);

  private shakeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const count = this.shakeTrigger();
      if (count > 0) {
        this.triggerShake();
      }
    });
  }

  getTileClasses(tile: Tile): string {
    const valueClass = tile.value <= 2048 ? `tile-${tile.value}` : 'tile-super';
    const digits = String(tile.value).length;
    const digitClass = digits >= 5 ? 'digits-5' : digits >= 3 ? `digits-${digits}` : '';
    const animClass = tile.isMerged ? 'is-merged' : tile.isNew ? 'is-new' : '';
    return [valueClass, digitClass, animClass].filter(Boolean).join(' ');
  }

  private triggerShake(): void {
    if (this.shakeTimer !== null) {
      clearTimeout(this.shakeTimer);
    }
    this.isShaking.set(false);
    setTimeout(() => this.isShaking.set(true), 0);
    this.shakeTimer = setTimeout(() => {
      this.isShaking.set(false);
    }, 300);
  }
}
