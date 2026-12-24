# Google AdMob & UMP Consent Setup Guide

Number Bloom uses `@capacitor-community/admob` v9 (`src/app/core/services/ads.service.ts`) with Google's User Messaging Platform (UMP) SDK.

---

## 1. Ad Formats Implemented

| Format | Placement | Behavior |
|---|---|---|
| **Adaptive Banner** | Bottom of `GamePage` (`BannerAdSlotComponent`) | Reserves `56px + env(safe-area-inset-bottom)` so it never overlaps the 4×4 board; hidden when leaving `GamePage`. |
| **Interstitial** | Between completed games (`Play Again`) | Configurable frequency cap in `environment*.ts`: max 1 ad every `3` completed games AND minimum `120000 ms` (2 minutes) cooldown. |
| **Rewarded Video** | Extra Undo & Game Over Second Chance | Strictly optional. Reward is granted **only** when the SDK fires `RewardAdPluginEvents.Rewarded` / positive reward confirmation. |

---

## 2. Consent & Privacy Flow (`AdsService.initialize()`)

1. Calls `AdMob.requestConsentInfo()` on launch.
2. If `isConsentFormAvailable` and `status === AdmobConsentStatus.REQUIRED`, presents `AdMob.showConsentForm()`.
3. Calls `AdMob.initialize()` and preloads ads **only** when `consentInfo.canRequestAds === true`.
4. Players can reopen the privacy choices form anytime via **Settings → Manage Privacy Consent** (`AdsService.managePrivacyConsent()`).

---

## 3. Official Google Test Identifiers (Current Dev Config)

These official test IDs are configured in `src/environments/environment.ts`, `android/app/src/main/AndroidManifest.xml`, and `ios/App/App/Info.plist`:

- **Android App ID:** `ca-app-pub-3940256099942544~3347511713`
- **Android Banner:** `ca-app-pub-3940256099942544/6300978111`
- **Android Interstitial:** `ca-app-pub-3940256099942544/1033173712`
- **Android Rewarded:** `ca-app-pub-3940256099942544/5224354917`
- **iOS App ID:** `ca-app-pub-3940256099942544~1458002511`
- **iOS Banner:** `ca-app-pub-3940256099942544/2934735716`
- **iOS Interstitial:** `ca-app-pub-3940256099942544/4411268494`
- **iOS Rewarded:** `ca-app-pub-3940256099942544/1712485313`

**Never click your own live production ads.** Always use test IDs or registered AdMob test devices during QA.

---

## 4. Switching to Production AdMob IDs

1. In the Google AdMob console, create two apps (**Number Bloom Android** and **Number Bloom iOS**) and three ad units each (Banner, Interstitial, Rewarded).
2. In AdMob **Privacy & messaging**, configure GDPR / European regulations and iOS ATT messaging.
3. Update:
   - `src/environments/environment.prod.ts` (ad unit IDs, `isTesting: false`)
   - `android/app/src/main/AndroidManifest.xml` (`com.google.android.gms.ads.APPLICATION_ID`)
   - `ios/App/App/Info.plist` (`GADApplicationIdentifier`)
4. Run `npm run build` and `npx cap sync`.
