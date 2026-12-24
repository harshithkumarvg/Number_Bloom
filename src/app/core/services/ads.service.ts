import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  type AdMobPlugin,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  type AdOptions,
  type BannerAdOptions,
  type RewardAdOptions,
} from '@capacitor-community/admob';
import { environment } from '../../../environments/environment';
import type { ConsentState, ConsentStatus } from '../models/game-state.model';
import { StorageService } from './storage.service';

export interface AdMobGateway {
  api: AdMobPlugin;
}

export const ADMOB_PLUGIN = new InjectionToken<AdMobGateway>('ADMOB_PLUGIN', {
  providedIn: 'root',
  factory: () => ({ api: AdMob }),
});

export interface RewardedAdResult {
  rewarded: boolean;
  error?: string;
}

const DEFAULT_CONSENT_STATE: ConsentState = {
  status: 'UNKNOWN',
  canRequestAds: false,
  isPrivacyOptionsRequired: false,
};

@Injectable({ providedIn: 'root' })
export class AdsService {
  private readonly storage = inject(StorageService);
  private readonly admob = inject(ADMOB_PLUGIN).api;

  private readonly initializedSignal = signal<boolean>(false);
  private readonly consentStateSignal = signal<ConsentState>({ ...DEFAULT_CONSENT_STATE });
  private readonly bannerVisibleSignal = signal<boolean>(false);
  private readonly bannerHeightSignal = signal<number>(0);
  private readonly interstitialReadySignal = signal<boolean>(false);
  private readonly rewardedReadySignal = signal<boolean>(false);

  private completedGamesSinceLastAd = 0;
  private lastInterstitialTimestamp = 0;
  private listenersRegistered = false;
  private readonly listenerHandles: PluginListenerHandle[] = [];
  private initPromise: Promise<void> | null = null;
  private rewardEarnedInActiveAd = false;
  private activeRewardResolver: ((result: RewardedAdResult) => void) | null = null;

  readonly isInitialized = this.initializedSignal.asReadonly();
  readonly consentState = this.consentStateSignal.asReadonly();
  readonly isBannerVisible = this.bannerVisibleSignal.asReadonly();
  readonly bannerHeight = this.bannerHeightSignal.asReadonly();
  readonly isInterstitialReady = this.interstitialReadySignal.asReadonly();
  readonly isRewardedReady = this.rewardedReadySignal.asReadonly();
  readonly isNativeAds = computed(() => Capacitor.isNativePlatform());

  async initialize(): Promise<void> {
    if (this.initializedSignal()) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.performInitialize().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  private async performInitialize(): Promise<void> {
    const adMeta = await this.storage.loadAdMeta();
    this.completedGamesSinceLastAd = adMeta.completedGamesSinceLastAd;
    this.lastInterstitialTimestamp = adMeta.lastInterstitialTimestamp;

    if (!Capacitor.isNativePlatform()) {
      this.consentStateSignal.set({
        status: 'NOT_REQUIRED',
        canRequestAds: !environment.production,
        isPrivacyOptionsRequired: false,
      });
      this.initializedSignal.set(true);
      return;
    }

    try {
      await this.registerAdListeners();
      let consentInfo = await this.admob.requestConsentInfo();

      if (
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        consentInfo = await this.admob.showConsentForm();
      }

      const mappedConsent: ConsentState = {
        status: consentInfo.status as ConsentStatus,
        canRequestAds: Boolean(consentInfo.canRequestAds),
        isPrivacyOptionsRequired:
          consentInfo.privacyOptionsRequirementStatus === 'REQUIRED',
      };
      this.consentStateSignal.set(mappedConsent);

      if (!mappedConsent.canRequestAds) {
        this.initializedSignal.set(true);
        return;
      }

      await this.admob.initialize({
        initializeForTesting: environment.admob.isTesting,
      });

      this.initializedSignal.set(true);
      await Promise.all([this.prepareInterstitial(), this.prepareRewardedAd()]);
    } catch (error) {
      console.warn('AdMob initialization failed; continuing in offline-safe mode:', error);
      this.consentStateSignal.set({
        status: 'UNKNOWN',
        canRequestAds: false,
        isPrivacyOptionsRequired: false,
      });
      this.initializedSignal.set(true);
    }
  }

  async managePrivacyConsent(): Promise<ConsentState> {
    if (!Capacitor.isNativePlatform()) {
      return this.consentStateSignal();
    }

    try {
      const current = this.consentStateSignal();
      if (current.isPrivacyOptionsRequired) {
        await this.admob.showPrivacyOptionsForm();
      } else {
        const info = await this.admob.requestConsentInfo();
        if (info.isConsentFormAvailable) {
          await this.admob.showConsentForm();
        }
      }

      const updated = await this.admob.requestConsentInfo();
      const mapped: ConsentState = {
        status: updated.status as ConsentStatus,
        canRequestAds: Boolean(updated.canRequestAds),
        isPrivacyOptionsRequired:
          updated.privacyOptionsRequirementStatus === 'REQUIRED',
      };
      this.consentStateSignal.set(mapped);

      if (mapped.canRequestAds) {
        await this.admob.initialize({
          initializeForTesting: environment.admob.isTesting,
        });
        await Promise.all([this.prepareInterstitial(), this.prepareRewardedAd()]);
      } else {
        await this.removeBanner();
      }

      return mapped;
    } catch (error) {
      console.warn('Unable to open privacy consent form:', error);
      return this.consentStateSignal();
    }
  }

  async showBanner(): Promise<void> {
    if (!this.initializedSignal()) {
      await this.initialize();
    }
    if (!Capacitor.isNativePlatform()) {
      this.bannerVisibleSignal.set(true);
      this.bannerHeightSignal.set(60);
      return;
    }
    if (!this.consentStateSignal().canRequestAds) {
      return;
    }

    try {
      const options: BannerAdOptions = {
        adId: this.getBannerAdId(),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: environment.admob.isTesting,
      };
      await this.admob.showBanner(options);
      this.bannerVisibleSignal.set(true);
      this.bannerHeightSignal.set(60);
    } catch (error) {
      console.warn('Failed to show banner ad:', error);
    }
  }

  async hideBanner(): Promise<void> {
    this.bannerVisibleSignal.set(false);
    this.bannerHeightSignal.set(0);
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await this.admob.hideBanner();
    } catch {
      // Banner might not have been created yet
    }
  }

  async removeBanner(): Promise<void> {
    this.bannerVisibleSignal.set(false);
    this.bannerHeightSignal.set(0);
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await this.admob.removeBanner();
    } catch {
      // Ignore if no banner exists
    }
  }

  async prepareInterstitial(): Promise<void> {
    if (!Capacitor.isNativePlatform() || !this.consentStateSignal().canRequestAds) {
      return;
    }

    try {
      const options: AdOptions = {
        adId: this.getInterstitialAdId(),
        isTesting: environment.admob.isTesting,
      };
      await this.admob.prepareInterstitial(options);
      this.interstitialReadySignal.set(true);
    } catch (error) {
      this.interstitialReadySignal.set(false);
      console.warn('Interstitial preload failed:', error);
    }
  }

  async recordCompletedGame(): Promise<void> {
    this.completedGamesSinceLastAd += 1;
    await this.storage.saveAdMeta({
      completedGamesSinceLastAd: this.completedGamesSinceLastAd,
      lastInterstitialTimestamp: this.lastInterstitialTimestamp,
    });
  }

  isInterstitialEligible(now = Date.now()): boolean {
    if (!this.consentStateSignal().canRequestAds) {
      return false;
    }
    const { gamesPerInterstitial, minIntervalMs } = environment.admob.interstitial;
    if (this.completedGamesSinceLastAd < gamesPerInterstitial) {
      return false;
    }
    if (
      this.lastInterstitialTimestamp > 0 &&
      now - this.lastInterstitialTimestamp < minIntervalMs
    ) {
      return false;
    }
    return true;
  }

  async showInterstitialIfEligible(now = Date.now()): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }
    if (!this.isInterstitialEligible(now)) {
      return false;
    }
    if (!this.interstitialReadySignal()) {
      await this.prepareInterstitial();
      if (!this.interstitialReadySignal()) {
        return false;
      }
    }

    try {
      this.interstitialReadySignal.set(false);
      await this.admob.showInterstitial();
      this.completedGamesSinceLastAd = 0;
      this.lastInterstitialTimestamp = now;
      await this.storage.saveAdMeta({
        completedGamesSinceLastAd: 0,
        lastInterstitialTimestamp: now,
      });
      void this.prepareInterstitial();
      return true;
    } catch (error) {
      console.warn('Interstitial show failed:', error);
      void this.prepareInterstitial();
      return false;
    }
  }

  async prepareRewardedAd(): Promise<void> {
    if (!Capacitor.isNativePlatform() || !this.consentStateSignal().canRequestAds) {
      return;
    }

    try {
      const options: RewardAdOptions = {
        adId: this.getRewardedAdId(),
        isTesting: environment.admob.isTesting,
      };
      await this.admob.prepareRewardVideoAd(options);
      this.rewardedReadySignal.set(true);
    } catch (error) {
      this.rewardedReadySignal.set(false);
      console.warn('Rewarded ad preload failed:', error);
    }
  }

  async showRewardedAd(): Promise<RewardedAdResult> {
    if (!this.initializedSignal()) {
      await this.initialize();
    }

    if (!Capacitor.isNativePlatform()) {
      if (!environment.production) {
        return { rewarded: true };
      }
      return {
        rewarded: false,
        error: 'Rewarded ads are available on mobile devices.',
      };
    }

    if (!this.consentStateSignal().canRequestAds) {
      return {
        rewarded: false,
        error: 'Ad consent is required before displaying rewarded ads.',
      };
    }

    if (!this.rewardedReadySignal()) {
      await this.prepareRewardedAd();
      if (!this.rewardedReadySignal()) {
        return {
          rewarded: false,
          error: 'No rewarded ad is currently available. Please check your connection.',
        };
      }
    }

    this.rewardEarnedInActiveAd = false;
    this.rewardedReadySignal.set(false);

    return new Promise<RewardedAdResult>((resolve) => {
      this.activeRewardResolver = resolve;

      void this.admob
        .showRewardVideoAd()
        .then((rewardItem) => {
          if (rewardItem && rewardItem.amount > 0) {
            this.rewardEarnedInActiveAd = true;
          }
          // Wait briefly for Dismissed listener if not resolved yet; resolve if SDK resolved after close
          setTimeout(() => {
            if (this.activeRewardResolver) {
              this.finishActiveReward(this.rewardEarnedInActiveAd);
            }
          }, 250);
        })
        .catch((error) => {
          console.warn('Rewarded ad playback error:', error);
          this.finishActiveReward(false, 'Unable to display rewarded video.');
        });
    });
  }

  getCompletedGamesCount(): number {
    return this.completedGamesSinceLastAd;
  }

  private finishActiveReward(rewarded: boolean, error?: string): void {
    const resolver = this.activeRewardResolver;
    this.activeRewardResolver = null;
    this.rewardEarnedInActiveAd = false;
    if (resolver) {
      resolver(rewarded ? { rewarded: true } : { rewarded: false, error });
    }
    void this.prepareRewardedAd();
  }

  private async registerAdListeners(): Promise<void> {
    if (this.listenersRegistered) {
      return;
    }
    this.listenersRegistered = true;

    const handles = await Promise.all([
      this.admob.addListener(InterstitialAdPluginEvents.Loaded, () => {
        this.interstitialReadySignal.set(true);
      }),
      this.admob.addListener(InterstitialAdPluginEvents.FailedToLoad, () => {
        this.interstitialReadySignal.set(false);
      }),
      this.admob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        void this.prepareInterstitial();
      }),
      this.admob.addListener(InterstitialAdPluginEvents.FailedToShow, () => {
        void this.prepareInterstitial();
      }),
      this.admob.addListener(RewardAdPluginEvents.Loaded, () => {
        this.rewardedReadySignal.set(true);
      }),
      this.admob.addListener(RewardAdPluginEvents.FailedToLoad, () => {
        this.rewardedReadySignal.set(false);
      }),
      this.admob.addListener(RewardAdPluginEvents.Rewarded, (item) => {
        if (!item || item.amount > 0) {
          this.rewardEarnedInActiveAd = true;
        }
      }),
      this.admob.addListener(RewardAdPluginEvents.Dismissed, () => {
        if (this.activeRewardResolver) {
          this.finishActiveReward(
            this.rewardEarnedInActiveAd,
            this.rewardEarnedInActiveAd ? undefined : 'Video closed before earning reward.',
          );
        } else {
          void this.prepareRewardedAd();
        }
      }),
      this.admob.addListener(RewardAdPluginEvents.FailedToShow, () => {
        if (this.activeRewardResolver) {
          this.finishActiveReward(false, 'Rewarded video failed to display.');
        } else {
          void this.prepareRewardedAd();
        }
      }),
    ]);

    this.listenerHandles.push(...handles);
  }

  private getBannerAdId(): string {
    return Capacitor.getPlatform() === 'ios'
      ? environment.admob.ios.bannerAdId
      : environment.admob.android.bannerAdId;
  }

  private getInterstitialAdId(): string {
    return Capacitor.getPlatform() === 'ios'
      ? environment.admob.ios.interstitialAdId
      : environment.admob.android.interstitialAdId;
  }

  private getRewardedAdId(): string {
    return Capacitor.getPlatform() === 'ios'
      ? environment.admob.ios.rewardedAdId
      : environment.admob.android.rewardedAdId;
  }
}
