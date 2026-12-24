import { Component, EventEmitter, Output, inject } from '@angular/core';
import { IonIcon, IonToggle } from '@ionic/angular';
import { AudioService } from '../../../core/services/audio.service';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-pause-modal',
  standalone: true,
  imports: [IonIcon, IonToggle],
  template: `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Game paused">
      <div class="nb-card modal-card">
        <div class="modal-header">
          <div class="badge-icon">
            <ion-icon name="pause"></ion-icon>
          </div>
          <h2>Paused</h2>
          <p>Take a breather. Your board is safely saved.</p>
        </div>

        <div class="quick-settings">
          <div class="toggle-row">
            <span>Sound Effects</span>
            <ion-toggle
              [checked]="settings.soundEnabled()"
              (ionChange)="onSoundChange($event.detail.checked)"
            ></ion-toggle>
          </div>
          <div class="toggle-row">
            <span>Music</span>
            <ion-toggle
              [checked]="settings.musicEnabled()"
              (ionChange)="onMusicChange($event.detail.checked)"
            ></ion-toggle>
          </div>
          <div class="toggle-row">
            <span>Vibration</span>
            <ion-toggle
              [checked]="settings.vibrationEnabled()"
              (ionChange)="onVibrationChange($event.detail.checked)"
            ></ion-toggle>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-primary nb-btn-pressable" (click)="resume.emit()">
            <ion-icon name="play"></ion-icon>
            <span>Resume</span>
          </button>
          <button type="button" class="btn-secondary nb-btn-pressable" (click)="restart.emit()">
            <ion-icon name="refresh"></ion-icon>
            <span>Restart</span>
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
        background: rgba(57, 53, 47, 0.45);
        backdrop-filter: blur(4px);
        display: grid;
        place-items: center;
        padding: 20px;
        z-index: 100;
        animation: nbFadeIn 160ms ease;
      }

      .modal-card {
        width: min(92vw, 360px);
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .modal-header {
        text-align: center;
        h2 {
          margin: 10px 0 4px;
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--nb-text);
        }
        p {
          margin: 0;
          font-size: 0.88rem;
          color: var(--nb-text-secondary);
        }
      }

      .badge-icon {
        width: 52px;
        height: 52px;
        margin: 0 auto;
        border-radius: 16px;
        background: var(--nb-primary-tint);
        color: var(--nb-primary);
        display: grid;
        place-items: center;
        font-size: 1.45rem;
      }

      .quick-settings {
        background: var(--nb-bg);
        border-radius: 14px;
        padding: 6px 14px;
      }

      .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 0.94rem;
        font-weight: 700;
        color: var(--nb-text);
      }

      .modal-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .btn-primary,
      .btn-secondary,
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

      .btn-primary {
        border: none;
        background: linear-gradient(135deg, var(--nb-primary-light), var(--nb-primary));
        color: #ffffff;
        box-shadow: var(--nb-shadow-purple);
      }

      .btn-secondary {
        border: 1px solid var(--nb-border);
        background: var(--nb-surface);
        color: var(--nb-text);
      }

      .btn-ghost {
        border: none;
        background: transparent;
        color: var(--nb-text-secondary);
      }

      @keyframes nbFadeIn {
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
export class PauseModalComponent {
  readonly settings = inject(SettingsService);
  private readonly audio = inject(AudioService);

  @Output() readonly resume = new EventEmitter<void>();
  @Output() readonly restart = new EventEmitter<void>();
  @Output() readonly goHome = new EventEmitter<void>();

  async onSoundChange(enabled: boolean): Promise<void> {
    await this.settings.setSoundEnabled(enabled);
    this.audio.playClick();
  }

  async onMusicChange(enabled: boolean): Promise<void> {
    await this.settings.setMusicEnabled(enabled);
    this.audio.syncMusicState();
  }

  async onVibrationChange(enabled: boolean): Promise<void> {
    await this.settings.setVibrationEnabled(enabled);
  }
}
