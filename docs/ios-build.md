# iOS Build & App Store Publishing Guide

> **Note:** Compiling, signing, and archiving an iOS binary requires **macOS** and **Xcode**. You can develop and test the web/Angular codebase on Windows 11, then sync and build the `ios/` project on a Mac.

## 1. Prerequisites on macOS

1. Install **Xcode** (15/16+) from the Mac App Store and run `xcodebuild -runFirstLaunch`.
2. Install Node.js 22+ / 24+ and npm.
3. Verify Swift Package Manager support (Capacitor 9 uses `ios/App/CapApp-SPM` by default).

## 2. Sync Web Assets & SPM Plugins on macOS

On your Mac inside the repository root:

```bash
npm ci
npm run build
npx cap sync ios
```

*(Running `npx cap sync ios` on macOS creates the `ios/App/CapApp-SPM/symlinks/` links cleanly without Windows symlink permissions issues.)*

## 3. Pre-Release Identifiers & AdMob Configuration

1. **Bundle Identifier:**
   - Replace `com.yourstudio.numberbloom` in `capacitor.config.ts` and in Xcode (**Signing & Capabilities → Bundle Identifier**).
2. **AdMob App ID & Tracking:**
   - Open `ios/App/App/Info.plist`.
   - Replace the official Google test `GADApplicationIdentifier` (`ca-app-pub-3940256099942544~1458002511`) with your real iOS AdMob App ID.
   - Verify `NSUserTrackingUsageDescription` and `SKAdNetworkItems` (`cstr6suwn9.skadnetwork` plus any mediation SKAdNetwork IDs from Google's AdMob documentation) are present.
3. **Production Ad Unit IDs:**
   - Update `src/environments/environment.prod.ts` with your real iOS Banner, Interstitial, and Rewarded ad unit IDs.

## 4. Test on Simulator & Physical iPhone

```bash
npx cap open ios
```

1. Select your Development Team in **Signing & Capabilities**.
2. Run on an iPhone Simulator and on a physical iPhone (iOS 16+ required by `@capacitor-community/admob@9`).
3. Verify safe-area spacing around the notch/Dynamic Island and bottom home indicator, offline gameplay, UMP consent flow, and test ads.

## 5. Archive & Upload to App Store Connect

1. Select **Any iOS Device (arm64)** as the build destination in Xcode.
2. Choose **Product → Archive**.
3. In Organizer, click **Distribute App → App Store Connect → Upload**.
4. In App Store Connect, complete App Privacy disclosures, attach screenshots, link your Privacy Policy URL, and submit for App Review.
