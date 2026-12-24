import { Injectable, computed, inject, signal } from '@angular/core';
import type { AppSettings } from '../models/game-state.model';
import { DEFAULT_SETTINGS, StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly storage = inject(StorageService);
  private readonly settingsSignal = signal<AppSettings>({ ...DEFAULT_SETTINGS });
  private initialized = false;

  readonly settings = this.settingsSignal.asReadonly();
  readonly soundEnabled = computed(() => this.settingsSignal().soundEnabled);
  readonly musicEnabled = computed(() => this.settingsSignal().musicEnabled);
  readonly vibrationEnabled = computed(() => this.settingsSignal().vibrationEnabled);

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    const loaded = await this.storage.loadSettings();
    this.settingsSignal.set(loaded);
    this.initialized = true;
  }

  async setSoundEnabled(enabled: boolean): Promise<void> {
    await this.updateSettings({ soundEnabled: enabled });
  }

  async setMusicEnabled(enabled: boolean): Promise<void> {
    await this.updateSettings({ musicEnabled: enabled });
  }

  async setVibrationEnabled(enabled: boolean): Promise<void> {
    await this.updateSettings({ vibrationEnabled: enabled });
  }

  async toggleSound(): Promise<void> {
    await this.setSoundEnabled(!this.soundEnabled());
  }

  private async updateSettings(patch: Partial<AppSettings>): Promise<void> {
    const next: AppSettings = {
      ...this.settingsSignal(),
      ...patch,
    };
    this.settingsSignal.set(next);
    await this.storage.saveSettings(next);
  }
}
