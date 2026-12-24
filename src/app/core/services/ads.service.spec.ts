import { TestBed } from '@angular/core/testing';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { AdmobConsentStatus, type AdmobConsentInfo } from '@capacitor-community/admob';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMOB_PLUGIN, AdsService } from './ads.service';

describe('AdsService', () => {
  let service: AdsService;
  let admobMock: {
    requestConsentInfo: ReturnType<typeof vi.fn>;
    showConsentForm: ReturnType<typeof vi.fn>;
    showPrivacyOptionsForm: ReturnType<typeof vi.fn>;
    initialize: ReturnType<typeof vi.fn>;
    prepareInterstitial: ReturnType<typeof vi.fn>;
    showInterstitial: ReturnType<typeof vi.fn>;
    prepareRewardVideoAd: ReturnType<typeof vi.fn>;
    showRewardVideoAd: ReturnType<typeof vi.fn>;
    showBanner: ReturnType<typeof vi.fn>;
    hideBanner: ReturnType<typeof vi.fn>;
    removeBanner: ReturnType<typeof vi.fn>;
    addListener: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    localStorage.clear();
    await Preferences.clear();

    admobMock = {
      requestConsentInfo: vi.fn(),
      showConsentForm: vi.fn(),
      showPrivacyOptionsForm: vi.fn(),
      initialize: vi.fn().mockResolvedValue(undefined),
      prepareInterstitial: vi.fn().mockResolvedValue({ adUnitId: 'test' }),
      showInterstitial: vi.fn().mockResolvedValue(undefined),
      prepareRewardVideoAd: vi.fn().mockResolvedValue({ adUnitId: 'test' }),
      showRewardVideoAd: vi.fn().mockResolvedValue({ type: 'undo', amount: 1 }),
      showBanner: vi.fn().mockResolvedValue(undefined),
      hideBanner: vi.fn().mockResolvedValue(undefined),
      removeBanner: vi.fn().mockResolvedValue(undefined),
      addListener: vi.fn().mockResolvedValue({ remove: async () => undefined }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: ADMOB_PLUGIN, useValue: { api: admobMock } }],
    });
    service = TestBed.inject(AdsService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('enforces UMP consent before initializing AdMob SDK on native', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    admobMock.requestConsentInfo.mockResolvedValue({
      status: AdmobConsentStatus.REQUIRED,
      isConsentFormAvailable: true,
      canRequestAds: false,
      privacyOptionsRequirementStatus:
        'REQUIRED' as AdmobConsentInfo['privacyOptionsRequirementStatus'],
    });
    admobMock.showConsentForm.mockResolvedValue({
      status: AdmobConsentStatus.REQUIRED,
      isConsentFormAvailable: true,
      canRequestAds: false,
      privacyOptionsRequirementStatus:
        'REQUIRED' as AdmobConsentInfo['privacyOptionsRequirementStatus'],
    });

    await service.initialize();

    expect(admobMock.requestConsentInfo).toHaveBeenCalled();
    expect(admobMock.showConsentForm).toHaveBeenCalled();
    expect(admobMock.initialize).not.toHaveBeenCalled();
    expect(service.consentState().canRequestAds).toBe(false);
    expect(service.isInterstitialEligible()).toBe(false);
  });

  it('applies interstitial frequency limit of 3 completed games and cooldown interval', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    admobMock.requestConsentInfo.mockResolvedValue({
      status: AdmobConsentStatus.OBTAINED,
      isConsentFormAvailable: false,
      canRequestAds: true,
      privacyOptionsRequirementStatus:
        'NOT_REQUIRED' as AdmobConsentInfo['privacyOptionsRequirementStatus'],
    });

    await service.initialize();

    const t0 = 1_000_000;
    await service.recordCompletedGame();
    expect(service.isInterstitialEligible(t0)).toBe(false);

    await service.recordCompletedGame();
    expect(service.isInterstitialEligible(t0)).toBe(false);

    await service.recordCompletedGame();
    expect(service.isInterstitialEligible(t0)).toBe(true);

    const shown = await service.showInterstitialIfEligible(t0);
    expect(shown).toBe(true);
    expect(admobMock.showInterstitial).toHaveBeenCalledTimes(1);
    expect(service.getCompletedGamesCount()).toBe(0);

    // Next 3 games within cooldown (< 120000ms) must still be blocked
    await service.recordCompletedGame();
    await service.recordCompletedGame();
    await service.recordCompletedGame();
    expect(service.isInterstitialEligible(t0 + 60_000)).toBe(false);
    expect(service.isInterstitialEligible(t0 + 125_000)).toBe(true);
  });
});
