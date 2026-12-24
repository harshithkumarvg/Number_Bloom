import type { AppEnvironment } from './environment.model';

/**
 * Production environment configuration template.
 * Replace the AdMob unit placeholders and optional apiBaseUrl before store builds.
 */
export const environment: AppEnvironment = {
  production: true,
  appVersion: '1.0.0',
  apiBaseUrl: '',
  admob: {
    isTesting: false,
    android: {
      bannerAdId: 'REPLACE_WITH_PROD_ANDROID_BANNER_ID',
      interstitialAdId: 'REPLACE_WITH_PROD_ANDROID_INTERSTITIAL_ID',
      rewardedAdId: 'REPLACE_WITH_PROD_ANDROID_REWARDED_ID',
    },
    ios: {
      bannerAdId: 'REPLACE_WITH_PROD_IOS_BANNER_ID',
      interstitialAdId: 'REPLACE_WITH_PROD_IOS_INTERSTITIAL_ID',
      rewardedAdId: 'REPLACE_WITH_PROD_IOS_REWARDED_ID',
    },
    interstitial: {
      gamesPerInterstitial: 3,
      minIntervalMs: 120000,
    },
  },
};
