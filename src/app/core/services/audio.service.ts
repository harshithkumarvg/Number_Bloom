import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly settings = inject(SettingsService);
  private audioCtx: AudioContext | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;

  private readonly pentatonicNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

  playClick(): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    this.playTone(540, 0.045, 'sine', 0.08, 420);
  }

  playMove(): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    this.playTone(210, 0.06, 'triangle', 0.07, 175);
  }

  playMerge(tileValue: number): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    const power = Math.max(1, Math.min(12, Math.log2(tileValue)));
    const baseFreq = 280 * Math.pow(1.08, power - 1);
    this.playTone(baseFreq, 0.14, 'sine', 0.12, baseFreq * 1.25);
  }

  playNewRecord(): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.22, 'triangle', 0.12), idx * 80);
    });
  }

  playGameOver(): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    const notes = [392.0, 349.23, 293.66, 246.94];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.24, 'sine', 0.1), idx * 105);
    });
  }

  playReward(): void {
    if (!this.settings.soundEnabled()) {
      return;
    }
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.18, 'sine', 0.13), idx * 70);
    });
  }

  syncMusicState(): void {
    if (this.settings.musicEnabled()) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  startMusic(): void {
    if (!this.settings.musicEnabled() || this.musicTimer !== null) {
      return;
    }
    this.musicTimer = setInterval(() => {
      if (!this.settings.musicEnabled()) {
        this.stopMusic();
        return;
      }
      const note = this.pentatonicNotes[this.musicStep % this.pentatonicNotes.length];
      this.musicStep = (this.musicStep + 2) % this.pentatonicNotes.length;
      this.playTone(note, 0.45, 'sine', 0.025);
    }, 950);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  async hapticMove(): Promise<void> {
    if (!this.settings.vibrationEnabled() || !Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // Haptics unavailable on current device
    }
  }

  async hapticMerge(): Promise<void> {
    if (!this.settings.vibrationEnabled() || !Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      // Haptics unavailable on current device
    }
  }

  async hapticNewRecord(): Promise<void> {
    if (!this.settings.vibrationEnabled() || !Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      // Haptics unavailable on current device
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    if (!this.audioCtx) {
      try {
        this.audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => undefined);
    }
    return this.audioCtx;
  }

  private playTone(
    startFreq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
  ): void {
    const ctx = this.getAudioContext();
    if (!ctx) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(startFreq, now);
      if (endFreq && endFreq > 0) {
        oscillator.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(now);
      oscillator.stop(now + durationSec + 0.01);
    } catch {
      // Ignore audio scheduling errors in restricted environments
    }
  }
}
