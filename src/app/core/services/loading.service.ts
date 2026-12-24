import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly visibleSignal = signal<boolean>(false);
  private readonly messageSignal = signal<string>('Blooming your board...');
  private activeCount = 0;

  readonly isVisible = this.visibleSignal.asReadonly();
  readonly message = this.messageSignal.asReadonly();

  show(message = 'Blooming your board...'): void {
    this.activeCount += 1;
    this.messageSignal.set(message);
    this.visibleSignal.set(true);
  }

  hide(): void {
    this.activeCount = Math.max(0, this.activeCount - 1);
    if (this.activeCount === 0) {
      this.visibleSignal.set(false);
    }
  }

  async withLoading<T>(
    message: string,
    task: () => Promise<T>,
    minDurationMs = 360,
  ): Promise<T> {
    this.show(message);
    const minWait = new Promise((resolve) => setTimeout(resolve, minDurationMs));
    try {
      const [result] = await Promise.all([task(), minWait]);
      return result;
    } finally {
      this.hide();
    }
  }
}
