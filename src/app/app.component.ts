import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { App as CapacitorApp } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowUndo,
  barChart,
  checkmarkCircle,
  chevronBack,
  close,
  cloudOffline,
  documentText,
  film,
  flame,
  grid,
  home,
  informationCircle,
  musicalNotes,
  pause,
  person,
  phonePortrait,
  play,
  refresh,
  ribbon,
  settings,
  shieldCheckmark,
  sparkles,
  time,
  trash,
  trophy,
  volumeHigh,
  volumeMute,
} from 'ionicons/icons';
import { AudioService } from './core/services/audio.service';
import { GameService } from './core/services/game.service';
import { LoadingOverlayComponent } from './shared/components/loading-overlay/loading-overlay.component';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet, LoadingOverlayComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly audio = inject(AudioService);
  private readonly game = inject(GameService);
  private appStateHandle: PluginListenerHandle | null = null;

  constructor() {
    addIcons({
      arrowUndo,
      barChart,
      checkmarkCircle,
      chevronBack,
      close,
      cloudOffline,
      documentText,
      film,
      flame,
      grid,
      home,
      informationCircle,
      musicalNotes,
      pause,
      person,
      phonePortrait,
      play,
      refresh,
      ribbon,
      settings,
      shieldCheckmark,
      sparkles,
      time,
      trash,
      trophy,
      volumeHigh,
      volumeMute,
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      this.appStateHandle = await CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          this.audio.stopMusic();
          void this.game.flushPlayTime();
        } else {
          this.audio.syncMusicState();
        }
      });
    } catch {
      // Ignore listener registration errors in non-browser test runners
    }
  }

  ngOnDestroy(): void {
    if (this.appStateHandle) {
      void this.appStateHandle.remove();
    }
  }
}
