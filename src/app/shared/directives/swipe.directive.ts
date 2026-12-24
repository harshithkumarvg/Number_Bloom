import { Directive, HostListener, output } from '@angular/core';
import type { Direction } from '../../core/models/tile.model';

@Directive({
  selector: '[appSwipe]',
  standalone: true,
  host: {
    style: 'touch-action: none;',
  },
})
export class SwipeDirective {
  readonly swipe = output<Direction>();

  private startX: number | null = null;
  private startY: number | null = null;
  private readonly thresholdPx = 24;

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent): void {
    if (event.touches.length !== 1) {
      this.reset();
      return;
    }
    this.startX = event.touches[0].clientX;
    this.startY = event.touches[0].clientY;
  }

  @HostListener('touchmove', ['$event'])
  onTouchMove(event: TouchEvent): void {
    if (this.startX !== null && this.startY !== null) {
      event.preventDefault();
    }
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent): void {
    if (this.startX === null || this.startY === null || event.changedTouches.length === 0) {
      this.reset();
      return;
    }
    const endX = event.changedTouches[0].clientX;
    const endY = event.changedTouches[0].clientY;
    this.detectSwipe(endX - this.startX, endY - this.startY);
    this.reset();
  }

  @HostListener('pointerdown', ['$event'])
  onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return;
    }
    this.startX = event.clientX;
    this.startY = event.clientY;
  }

  @HostListener('pointerup', ['$event'])
  onPointerUp(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.startX === null || this.startY === null) {
      return;
    }
    this.detectSwipe(event.clientX - this.startX, event.clientY - this.startY);
    this.reset();
  }

  private detectSwipe(dx: number, dy: number): void {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < this.thresholdPx) {
      return;
    }

    if (absX > absY) {
      this.swipe.emit(dx > 0 ? 'right' : 'left');
    } else {
      this.swipe.emit(dy > 0 ? 'down' : 'up');
    }
  }

  private reset(): void {
    this.startX = null;
    this.startY = null;
  }
}
