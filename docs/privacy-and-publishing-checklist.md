# Privacy & App Store Publishing Checklist

## 1. Privacy Policy Disclosures

Before submitting to Google Play or the Apple App Store, publish a hosted Privacy Policy web page covering:

- **Local Storage:** Board state, best score, statistics, profile badge, and settings are stored locally on the user's device via Capacitor Preferences.
- **Advertising:** Google AdMob is used to serve Banner, Interstitial, and optional Rewarded Video ads. Google UMP manages regional consent (GDPR/EEA/UK) and iOS App Tracking Transparency (ATT) where applicable.
- **Optional Online Leaderboards:** Only enabled if a backend API URL is configured; public leaderboards display only display name, avatar badge, score, and highest tile (never email or credentials).
- **Contact & Deletion:** Provide a support email and instructions for clearing local app data or requesting backend profile deletion.

*(An offline-readable summary is also built into `Settings → Privacy Policy` inside the app.)*

---

## 2. Google Play Store Checklist

- [ ] Replace `com.yourstudio.numberbloom` in `capacitor.config.ts` and `android/app/build.gradle`.
- [ ] Replace test AdMob App ID in `android/app/src/main/AndroidManifest.xml` and ad unit IDs in `src/environments/environment.prod.ts`.
- [ ] Prepare store graphics: 512×512 app icon, 1024×500 feature graphic, phone & tablet screenshots.
- [ ] Declare **Contains ads: Yes** in Play Console.
- [ ] Complete **Data Safety** (Advertising ID / diagnostics via Google Mobile Ads SDK).
- [ ] Complete **Content Rating** and **Target Audience** declarations.
- [ ] Upload signed `.aab` (`npm run build`, `npx cap sync android`, Gradle release bundle).

---

## 3. Apple App Store Checklist

- [ ] Replace `com.yourstudio.numberbloom` in `capacitor.config.ts` and Xcode project.
- [ ] Replace test `GADApplicationIdentifier` in `ios/App/App/Info.plist` and ad unit IDs in `src/environments/environment.prod.ts`.
- [ ] Verify `NSUserTrackingUsageDescription` and `SKAdNetworkItems` in `Info.plist`.
- [ ] Prepare iOS App Icon (1024×1024) and iPhone/iPad screenshots.
- [ ] Complete **App Privacy** questionnaire in App Store Connect (Tracking / Advertising Data linked to Google Mobile Ads SDK).
- [ ] Run `npm run build` and `npx cap sync ios` on macOS, test on physical iPhone, archive, and upload.

---

## 4. Pre-Release QA Checklist

- [ ] Game starts with 2 tiles and runs 100% offline.
- [ ] Four-direction swipes and merges work smoothly without double-merging.
- [ ] Score, best score, statistics, and settings persist across app restarts.
- [ ] Free undo and restart confirmation behave accurately.
- [ ] Audio & vibration toggles mute/unmute effects and haptics immediately.
- [ ] Banner ad never overlaps the 4×4 board; interstitial respects frequency cap; rewarded ad grants benefit only on completion.
- [ ] Consent denial / offline network states do not crash or block gameplay.
