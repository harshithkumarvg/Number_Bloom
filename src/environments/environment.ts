import type { AppEnvironment } from './environment.model';

/**
 * Development / testing environment configuration.
 * Uses Google's official AdMob test ad unit IDs.
 */
export const environment: AppEnvironment = {
  production: false,
  appVersion: '1.0.0',
  apiBaseUrl: '',
  admob: {
    isTesting: true,
    android: {
      bannerAdId: 'ca-app-pub-3940256099942544/6300978111',
      interstitialAdId: 'ca-app-pub-3940256099942544/1033173712',
      rewardedAdId: 'ca-app-pub-3940256099942544/5224354917',
    },
    ios: {
      bannerAdId: 'ca-app-pub-3940256099942544/2934735716',
      interstitialAdId: 'ca-app-pub-3940256099942544/4411268494',
      rewardedAdId: 'ca-app-pub-3940256099942544/1712485313',
    },
    interstitial: {
      gamesPerInterstitial: 3,
      minIntervalMs: 120000,
    },
  },
};
