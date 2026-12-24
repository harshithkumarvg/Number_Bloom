export interface AdMobEnvironmentConfig {
  isTesting: boolean;
  android: {
    bannerAdId: string;
    interstitialAdId: string;
    rewardedAdId: string;
  };
  ios: {
    bannerAdId: string;
    interstitialAdId: string;
    rewardedAdId: string;
  };
  interstitial: {
    gamesPerInterstitial: number;
    minIntervalMs: number;
  };
}

export interface AppEnvironment {
  production: boolean;
  appVersion: string;
  apiBaseUrl: string;
  admob: AdMobEnvironmentConfig;
}
