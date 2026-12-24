# Number Bloom — Release & Launch TODO

Roadmap to take **Number Bloom** from the current working web + Capacitor build to **Google Play Store** and **Apple App Store** release.

---

## Step 1: Finalize Branding & Native Assets

- [ ] **Commit recent changes locally** (splash screen, loading overlay, colorful UI upgrades, and `docs/`):
  ```powershell
  git add -A
  git commit -m "feat: add vibrant splash screen, loading overlay, colorful UI, and publishing docs"
  ```
- [ ] **Set real App ID:** Replace the placeholder `com.yourstudio.numberbloom` with your registered reverse-domain identifier in:
  - [`capacitor.config.ts`](capacitor.config.ts)
  - [`android/app/build.gradle`](android/app/build.gradle)
  - Xcode project (`ios/App/App.xcodeproj`)
- [ ] **Generate native icons & splash screens:** Replace the default Capacitor PNGs in `android/app/src/main/res/` and `ios/App/App/Assets.xcassets/` with Number Bloom assets generated from [`src/assets/icons/app-icon.svg`](src/assets/icons/app-icon.svg) (for example via `@capacitor/assets`).

---

## Step 2: Android Build & Physical Device Testing (Windows 11)

- [ ] Install **Android Studio** (includes JDK, Android SDK, and emulator).
- [ ] Build and open the Android project:
  ```powershell
  npm run build
  npx cap sync android
  npx cap open android
  ```
- [ ] Test on an Android emulator and a physical Android phone:
  - [ ] Verify 60 FPS animations, swipe feel, offline (Airplane Mode) play, audio/haptics, and saved progress restore after force-close.
  - [ ] Verify **test** AdMob Banner, Interstitial (every 3 completed games + 2-minute cooldown), Rewarded Video ads, and UMP consent flow.

---

## Step 3: AdMob Production IDs & Hosted Privacy Policy

- [ ] In **Google AdMob**, create **Number Bloom Android** and **Number Bloom iOS** apps, create Banner / Interstitial / Rewarded ad units for each, and configure GDPR/UMP & iOS ATT messaging (see [`docs/admob-setup.md`](docs/admob-setup.md)).
- [ ] Publish a public **Privacy Policy** webpage (see disclosures in [`docs/privacy-and-publishing-checklist.md`](docs/privacy-and-publishing-checklist.md)).
- [ ] Replace the test/placeholder AdMob IDs in:
  - [`src/environments/environment.prod.ts`](src/environments/environment.prod.ts) (`isTesting: false` and real ad unit IDs)
  - [`android/app/src/main/AndroidManifest.xml`](android/app/src/main/AndroidManifest.xml) (`com.google.android.gms.ads.APPLICATION_ID`)
  - [`ios/App/App/Info.plist`](ios/App/App/Info.plist) (`GADApplicationIdentifier`)

---

## Step 4: Publish to Google Play Store

- [ ] Generate a signed release `.aab` in Android Studio and back up your `.jks` keystore safely outside Git (see [`docs/android-build.md`](docs/android-build.md)).
- [ ] Prepare Play Store graphics and copy: 512×512 icon, 1024×500 feature graphic, phone & tablet screenshots, short description, and full description.
- [ ] Upload `.aab` to **Internal Testing** first.
- [ ] Complete **Data Safety**, **Advertising ID**, **Content Rating**, and **Target Audience** declarations.
- [ ] Complete Closed Testing (if required by your Play Console account) and submit for Production review.

---

## Step 5: Build & Publish to Apple App Store (Requires macOS + Xcode)

- [ ] Pull the repository on a Mac with Xcode installed and run:
  ```bash
  npm ci
  npm run build
  npx cap sync ios
  npx cap open ios
  ```
- [ ] Configure your Apple Developer signing team & Bundle Identifier in Xcode.
- [ ] Test on iPhone Simulator and a physical iPhone (iOS 16+), checking safe areas, offline gameplay, UMP/ATT prompts, and test ads (see [`docs/ios-build.md`](docs/ios-build.md)).
- [ ] Archive the app in Xcode, upload to **App Store Connect**, complete **App Privacy** disclosures and screenshots, and submit for App Review.

---

## Step 6: Optional Phase 2 — Online Leaderboards & Post-Launch Features

- [ ] Provision **MongoDB Atlas** and deploy the backend in [`server/`](server/src/server.js) over HTTPS using [`server/.env.example`](server/.env.example).
- [ ] Set `apiBaseUrl` in [`src/environments/environment.prod.ts`](src/environments/environment.prod.ts) to activate live global and weekly leaderboards.
- [ ] Consider post-MVP enhancements: Daily Challenges, Custom Tile Themes, Achievements, and Timed Mode.
