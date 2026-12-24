import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { AudioService } from '../../core/services/audio.service';
import { DEFAULT_PROFILE, StorageService } from '../../core/services/storage.service';

const AVATAR_OPTIONS = [
  {
    id: 'lotus',
    label: 'Lotus',
    icon: 'sparkles',
    gradient: 'linear-gradient(135deg, #9b83e8, #7559d9)',
  },
  {
    id: 'crown',
    label: 'Champion',
    icon: 'trophy',
    gradient: 'linear-gradient(135deg, #ffc15e, #ff9f43)',
  },
  {
    id: 'flame',
    label: 'Spark',
    icon: 'flame',
    gradient: 'linear-gradient(135deg, #ff8da6, #ff6b8b)',
  },
  {
    id: 'ribbon',
    label: 'Classic',
    icon: 'ribbon',
    gradient: 'linear-gradient(135deg, #4fd1c5, #2ec4b6)',
  },
] as const;

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="goHome()" aria-label="Back to home">
            <ion-icon slot="icon-only" name="chevron-back"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Profile</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="nb-page-shell profile-shell">
        <div class="nb-card profile-card">
          <div class="avatar-preview" [style.background]="selectedGradient()">
            <ion-icon [name]="selectedIcon()"></ion-icon>
          </div>

          <label class="field-label" for="display-name-input">Display Name</label>
          <ion-input
            id="display-name-input"
            class="name-input"
            fill="outline"
            maxlength="24"
            [ngModel]="displayName()"
            (ngModelChange)="displayName.set($event)"
            placeholder="Bloom Player"
          ></ion-input>

          <span class="field-label">Choose Badge</span>
          <div class="avatar-grid">
            @for (option of avatarOptions; track option.id) {
              <button
                type="button"
                class="avatar-choice nb-btn-pressable"
                [class.selected]="selectedAvatar() === option.id"
                (click)="onSelectAvatar(option.id)"
              >
                <span class="badge-dot" [style.background]="option.gradient">
                  <ion-icon [name]="option.icon"></ion-icon>
                </span>
                <span>{{ option.label }}</span>
              </button>
            }
          </div>

          <button type="button" class="save-btn nb-btn-pressable" (click)="saveProfile()">
            Save Profile
          </button>
        </div>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .profile-shell {
        display: flex;
        flex-direction: column;
      }

      .profile-card {
        padding: 22px 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .avatar-preview {
        width: 78px;
        height: 78px;
        margin: 0 auto 4px;
        border-radius: 24px;
        color: #ffffff;
        display: grid;
        place-items: center;
        font-size: 2.15rem;
        box-shadow: var(--nb-shadow-purple);
        transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .field-label {
        font-size: 0.78rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--nb-text-secondary);
      }

      .name-input {
        --background: var(--nb-bg);
        --border-radius: 12px;
      }

      .avatar-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
      }

      .avatar-choice {
        padding: 12px;
        border-radius: 14px;
        border: 2px solid var(--nb-border);
        background: var(--nb-bg);
        color: var(--nb-text);
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 10px;

        &.selected {
          border-color: var(--nb-primary);
          background: var(--nb-primary-tint);
          color: var(--nb-primary);
        }
      }

      .badge-dot {
        width: 30px;
        height: 30px;
        border-radius: 10px;
        color: #ffffff;
        display: grid;
        place-items: center;
        font-size: 1rem;
      }

      .save-btn {
        margin-top: 6px;
        min-height: 50px;
        border: none;
        border-radius: 15px;
        background: linear-gradient(135deg, #8b6ff0, #7559d9, #d654a7);
        color: #ffffff;
        font-size: 1rem;
        font-weight: 800;
        box-shadow: var(--nb-shadow-purple);
      }
    `,
  ],
})
export class ProfilePage implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly audio = inject(AudioService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  readonly avatarOptions = AVATAR_OPTIONS;
  readonly displayName = signal<string>(DEFAULT_PROFILE.displayName);
  readonly selectedAvatar = signal<string>(DEFAULT_PROFILE.avatar);
  private playerId: string | undefined;

  async ngOnInit(): Promise<void> {
    const profile = await this.storage.loadProfile();
    this.playerId = profile.id;
    this.displayName.set(profile.displayName);
    this.selectedAvatar.set(profile.avatar);
  }

  selectedIcon(): string {
    return (
      this.avatarOptions.find((item) => item.id === this.selectedAvatar())?.icon ?? 'sparkles'
    );
  }

  selectedGradient(): string {
    return (
      this.avatarOptions.find((item) => item.id === this.selectedAvatar())?.gradient ??
      'linear-gradient(135deg, #9b83e8, #7559d9)'
    );
  }

  onSelectAvatar(id: string): void {
    this.audio.playClick();
    this.selectedAvatar.set(id);
  }

  async saveProfile(): Promise<void> {
    this.audio.playReward();
    const cleaned = this.displayName().trim() || DEFAULT_PROFILE.displayName;
    this.displayName.set(cleaned);
    await this.storage.saveProfile({
      id: this.playerId,
      displayName: cleaned,
      avatar: this.selectedAvatar(),
    });
    const toast = await this.toastCtrl.create({
      message: 'Profile saved locally.',
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }

  async goHome(): Promise<void> {
    this.audio.playClick();
    await this.router.navigate(['/home']);
  }
}
