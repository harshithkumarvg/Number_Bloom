import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { AdsService } from '../../core/services/ads.service';
import { AudioService } from '../../core/services/audio.service';
import { SettingsService } from '../../core/services/settings.service';
import { environment } from '../../../environments/environment';

type LegalDocKind = 'privacy' | 'terms' | 'about';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonIcon,
    IonToggle,
    IonModal,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="goHome()" aria-label="Back to home">
            <ion-icon slot="icon-only" name="chevron-back"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="nb-page-shell settings-shell">
        <section class="section-block">
          <h2 class="section-heading">Gameplay &amp; Audio</h2>
          <div class="nb-card settings-group">
            <div class="setting-row">
              <div class="setting-info">
                <span class="icon-chip purple">
                  <ion-icon name="volume-high"></ion-icon>
                </span>
                <div>
                  <strong>Sound Effects</strong>
                  <span>Tile slides, merges, and celebrations</span>
                </div>
              </div>
              <ion-toggle
                [checked]="settings.soundEnabled()"
                (ionChange)="onSoundChange($event.detail.checked)"
              ></ion-toggle>
            </div>

            <div class="setting-row">
              <div class="setting-info">
                <span class="icon-chip coral">
                  <ion-icon name="musical-notes"></ion-icon>
                </span>
                <div>
                  <strong>Background Music</strong>
                  <span>Gentle ambient tones during play</span>
                </div>
              </div>
              <ion-toggle
                [checked]="settings.musicEnabled()"
                (ionChange)="onMusicChange($event.detail.checked)"
              ></ion-toggle>
            </div>

            <div class="setting-row">
              <div class="setting-info">
                <span class="icon-chip teal">
                  <ion-icon name="phone-portrait"></ion-icon>
                </span>
                <div>
                  <strong>Vibration</strong>
                  <span>Haptic feedback on mobile devices</span>
                </div>
              </div>
              <ion-toggle
                [checked]="settings.vibrationEnabled()"
                (ionChange)="onVibrationChange($event.detail.checked)"
              ></ion-toggle>
            </div>
          </div>
        </section>

        <section class="section-block">
          <h2 class="section-heading">Privacy &amp; Legal</h2>
          <div class="nb-card settings-group">
            <button type="button" class="setting-link nb-btn-pressable" (click)="onManageConsent()">
              <div class="setting-info">
                <span class="icon-chip emerald">
                  <ion-icon name="shield-checkmark"></ion-icon>
                </span>
                <div>
                  <strong>Manage Privacy Consent</strong>
                  <span>Status: {{ ads.consentState().status }}</span>
                </div>
              </div>
            </button>

            <button type="button" class="setting-link nb-btn-pressable" (click)="openDoc('privacy')">
              <div class="setting-info">
                <span class="icon-chip sky">
                  <ion-icon name="document-text"></ion-icon>
                </span>
                <div>
                  <strong>Privacy Policy</strong>
                  <span>Local storage &amp; AdMob disclosures</span>
                </div>
              </div>
            </button>

            <button type="button" class="setting-link nb-btn-pressable" (click)="openDoc('terms')">
              <div class="setting-info">
                <span class="icon-chip amber">
                  <ion-icon name="document-text"></ion-icon>
                </span>
                <div>
                  <strong>Terms &amp; Conditions</strong>
                  <span>Fair play &amp; usage guidelines</span>
                </div>
              </div>
            </button>

            <button type="button" class="setting-link nb-btn-pressable" (click)="openDoc('about')">
              <div class="setting-info">
                <span class="icon-chip purple">
                  <ion-icon name="information-circle"></ion-icon>
                </span>
                <div>
                  <strong>About Number Bloom</strong>
                  <span>Version {{ appVersion }}</span>
                </div>
              </div>
            </button>
          </div>
        </section>
      </div>

      <ion-modal [isOpen]="activeDoc() !== null" (didDismiss)="activeDoc.set(null)">
        <ng-template>
          <ion-header>
            <ion-toolbar>
              <ion-title>{{ docTitle() }}</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="activeDoc.set(null)">
                  <ion-icon slot="icon-only" name="close"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>
          <ion-content class="ion-padding">
            <div class="doc-body">
              @if (activeDoc() === 'privacy') {
                <h3>Privacy Policy</h3>
                <p>
                  Number Bloom stores your board progress, best scores, statistics, and audio
                  preferences locally on your device so core gameplay works offline without
                  requiring an account.
                </p>
                <p>
                  Advertising is provided through Google AdMob using Google User Messaging Platform
                  (UMP) consent management. Where regional consent is required, personalized ads are
                  only requested after consent is obtained.
                </p>
                <p>
                  You can review or update your consent preferences anytime from Settings → Manage
                  Privacy Consent.
                </p>
              } @else if (activeDoc() === 'terms') {
                <h3>Terms &amp; Conditions</h3>
                <p>
                  Number Bloom is provided for personal, non-commercial entertainment. Optional
                  rewarded video ads grant in-game benefits only upon verified SDK completion.
                </p>
                <p>
                  Leaderboard scores submitted to optional online services may be validated and
                  moderated to keep rankings fair for all players.
                </p>
              } @else if (activeDoc() === 'about') {
                <h3>Number Bloom v{{ appVersion }}</h3>
                <p>
                  An original, lightweight 4×4 number puzzle game built with Angular, Ionic,
                  Capacitor, and Google AdMob.
                </p>
                <p>Core puzzle gameplay is 100% offline-ready.</p>
              }
            </div>
          </ion-content>
        </ng-template>
      </ion-modal>
    </ion-content>
  `,
  styles: [
    `
      .settings-shell {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .section-heading {
        margin: 0 0 8px 4px;
        font-size: 0.78rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--nb-text-secondary);
      }

      .settings-group {
        overflow: hidden;
      }

      .setting-row,
      .setting-link {
        width: 100%;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: transparent;
        border: none;
        text-align: left;
        border-bottom: 1px solid var(--nb-border);

        &:last-child {
          border-bottom: none;
        }
      }

      .setting-info {
        display: flex;
        align-items: center;
        gap: 12px;

        div {
          display: flex;
          flex-direction: column;
        }

        strong {
          font-size: 0.96rem;
          font-weight: 700;
          color: var(--nb-text);
        }

        span {
          font-size: 0.78rem;
          color: var(--nb-text-secondary);
        }
      }

      .icon-chip {
        width: 36px;
        height: 36px;
        border-radius: 11px;
        color: #ffffff;
        display: grid;
        place-items: center;
        font-size: 1.15rem;
        flex-shrink: 0;

        &.purple {
          background: linear-gradient(135deg, #9b83e8, #7559d9);
        }
        &.coral {
          background: linear-gradient(135deg, #ff8da6, #ff6b8b);
        }
        &.teal {
          background: linear-gradient(135deg, #4fd1c5, #2ec4b6);
        }
        &.emerald {
          background: linear-gradient(135deg, #6bd98e, #4b9b72);
        }
        &.sky {
          background: linear-gradient(135deg, #74c0fc, #4ea8de);
        }
        &.amber {
          background: linear-gradient(135deg, #ffc15e, #ff9f43);
        }
      }

      .doc-body {
        line-height: 1.6;
        color: var(--nb-text);

        h3 {
          margin-top: 0;
          font-weight: 800;
        }
      }
    `,
  ],
})
export class SettingsPage implements OnInit {
  readonly settings = inject(SettingsService);
  readonly ads = inject(AdsService);
  private readonly audio = inject(AudioService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  readonly appVersion = environment.appVersion;
  readonly activeDoc = signal<LegalDocKind | null>(null);

  async ngOnInit(): Promise<void> {
    await this.settings.init();
    await this.ads.initialize();
  }

  docTitle(): string {
    switch (this.activeDoc()) {
      case 'privacy':
        return 'Privacy Policy';
      case 'terms':
        return 'Terms & Conditions';
      case 'about':
        return 'About';
      default:
        return '';
    }
  }

  openDoc(kind: LegalDocKind): void {
    this.audio.playClick();
    this.activeDoc.set(kind);
  }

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

  async onManageConsent(): Promise<void> {
    this.audio.playClick();
    const state = await this.ads.managePrivacyConsent();
    const message = this.ads.isNativeAds()
      ? `Consent status updated: ${state.status}`
      : 'Privacy consent dialog runs on Android and iOS devices via Google UMP.';
    const toast = await this.toastCtrl.create({ message, duration: 2400, position: 'bottom' });
    await toast.present();
  }

  async goHome(): Promise<void> {
    this.audio.playClick();
    await this.router.navigate(['/home']);
  }
}
