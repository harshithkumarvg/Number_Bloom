# Android Build & Google Play Publishing Guide

## 1. Prerequisites on Windows 11

1. Install **Android Studio** (includes Android SDK and bundled JetBrains JDK).
2. In Android Studio SDK Manager, install:
   - Android SDK Platform **35/36/37** (matching `android/variables.gradle` `compileSdkVersion = 37`)
   - Android SDK Build-Tools
   - Android Emulator (for virtual testing)
3. Verify Java and `adb` are available in your terminal (`JAVA_HOME` and `ANDROID_HOME` configured).

## 2. Pre-Release Identifiers & AdMob Configuration

Before building a release `.aab` for Google Play:

1. **Application ID (`com.yourstudio.numberbloom`):**
   - Update `appId` in `capacitor.config.ts`.
   - Update `applicationId` and `namespace` in `android/app/build.gradle` (and package directory under `android/app/src/main/java/` if renaming the Java namespace).
2. **AdMob App ID:**
   - Open `android/app/src/main/AndroidManifest.xml`.
   - Replace the official Google test App ID `ca-app-pub-3940256099942544~3347511713` with your real Android AdMob App ID.
3. **Production Ad Unit IDs:**
   - Open `src/environments/environment.prod.ts`.
   - Replace `REPLACE_WITH_PROD_ANDROID_BANNER_ID`, `REPLACE_WITH_PROD_ANDROID_INTERSTITIAL_ID`, and `REPLACE_WITH_PROD_ANDROID_REWARDED_ID` with your real AdMob ad unit IDs.

## 3. Build & Sync Web Assets

```powershell
npm run build
npx cap sync android
```

## 4. Test on Emulator or Physical Android Phone

```powershell
npx cap open android
```

1. Wait for Gradle sync to finish in Android Studio.
2. Connect a physical Android device with USB Debugging enabled (or start an AVD emulator).
3. Click **Run** to verify:
   - Core 4×4 gameplay & animations at 60 FPS.
   - Offline mode (Airplane Mode enabled).
   - Test Banner, Interstitial, and Rewarded ads (using dev build `ng build --configuration development` + test IDs).

## 5. Generate a Signed Android App Bundle (`.aab`)

1. In Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle**.
2. Create or select your upload keystore (`.jks`) — **store the keystore and passwords securely outside Git**.
3. Select the `release` build variant (`minifyEnabled true` is enabled in `android/app/build.gradle`).
4. Locate the generated `app-release.aab` in `android/app/release/`.

## 6. Google Play Console Checklist

- Upload `app-release.aab` to Internal Testing first.
- Complete **Data Safety**, **Advertising ID**, **Content Rating**, and **Target Audience** declarations.
- Host and link your public **Privacy Policy URL**.
- Complete closed/production testing requirements and submit for review.
