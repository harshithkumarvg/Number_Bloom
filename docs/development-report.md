# Number Bloom — Development Report

**Version:** 1.0.0  
**Host Environment:** Windows 11 (`win32 x64`), Node.js `v24.16.0`, npm `11.13.0`, Angular CLI `22.1.5`

---

## 1. Milestone Summary

1. **Project Scaffold & Design System (`2597ca0`)**
   - Created Angular 22 standalone zoneless workspace with SCSS and Vitest (`ng new`).
   - Installed `@ionic/angular@9.1.0`, `ionicons@8.1.1`, `@capacitor/*@9.x`, and `@capacitor-community/admob@9.1.0` with lockfile pinned.
   - Configured design tokens (`#FAF8F1` background, `#7559D9` primary purple, `#B9AD9E` board, `#EEE9DF` empty cells), safe-area support, original SVG brand logo/icon, and dev/prod environment file replacement.

2. **Pure Game Engine & Core Services (`1e26306`)**
   - Implemented pure 4×4 engine (`src/app/core/engine/game-engine.ts`) handling 2-tile initialization, 90%/10% spawning, 4-direction compaction/merging, double-merge prevention, scoring, and game-over detection.
   - Implemented `StorageService` (Capacitor Preferences + JSON/grid corruption recovery), `SettingsService`, `ScoreService`, `AudioService` (Web Audio API SFX + ambient loop + Capacitor Haptics), `AdsService` (UMP consent flow, Adaptive Banner, frequency-capped Interstitial, verified Rewarded Video), `GameService`, and `LeaderboardService`.

3. **UI/UX Screens, Gestures & Animations (`a1fb1bd`)**
   - Implemented lazy-loaded screens: `SplashPage`, `HomePage`, `GamePage` (with `PauseModalComponent` & `GameOverModalComponent`), `SettingsPage` (with Privacy Policy / Terms / About modals & UMP consent trigger), `StatisticsPage`, `LeaderboardPage`, and `ProfilePage`.
   - Implemented `TileBoardComponent` with GPU `translate3d` transitions, spawn/merge animations, and `SwipeDirective` + keyboard navigation (`Arrow*`, `WASD`, `Ctrl+Z`, `Escape`).

4. **Capacitor Native Projects (`android/` & `ios/`)**
   - Generated `android/` and `ios/` via `npx cap add android` and `npx cap add ios`.
   - Configured `android/app/src/main/AndroidManifest.xml` (`minSdkVersion = 26`, portrait lock, Google test App ID meta-data).
   - Configured `ios/App/App/Info.plist` (Google test `GADApplicationIdentifier`, `NSUserTrackingUsageDescription`, `SKAdNetworkItems`, portrait orientations).

5. **Optional MEAN Backend (`server/`)**
   - Implemented Express + Mongoose backend with `Player`, `Score`, `PlayerStatistics`, and `GameProgress` schemas.
   - Added `helmet`, strict CORS, `express-rate-limit`, JWT auth middleware, and `score-validator.service.js` to block tampered/impossible score submissions and protect PII.

---

## 2. Environment Notes & Manual Native Steps

During inspection on this Windows 11 machine, the following native toolchains were **not installed**:
- JDK (`java`), Android SDK (`adb`, `gradle`), and Android Studio
- MongoDB daemon (`mongod`)
- macOS / Xcode (required for iOS compilation and App Store archiving)

Additionally, Capacitor 9's iOS Swift Package Manager setup (`CapApp-SPM`) creates directory symlinks inside `ios/App/CapApp-SPM/symlinks/`. On Windows without Developer Mode enabled, `npx cap sync ios` copies web assets and `capacitor.config.json` but exits with `EPERM: operation not permitted, symlink` at the symlink step. Run `npx cap sync ios` on macOS (or enable Windows Developer Mode) before opening `ios/App/App.xcodeproj` in Xcode.

---

## 3. Acceptance Criteria Verification Status

- **Frontend Unit Tests (`npx ng test --watch=false`):** 6 test files, 20 tests passing (engine rules, storage corruption recovery, game service undo/rewarded/restart, AdMob UMP gating & frequency cap, `TileBoardComponent`, `App`).
- **Frontend Production Build (`npm run build`):** Passes with 0 errors and 0 warnings (`dist/number-bloom/browser`).
- **Capacitor Android Sync (`npx cap sync android`):** Copies web assets and syncs all 6 plugins (`@capacitor-community/admob`, `app`, `haptics`, `preferences`, `splash-screen`, `status-bar`).
- **Backend Tests (`npm --prefix server test`):** 2 test files, 9 tests passing (score validator + Supertest API integration tests with mocked Mongoose models).
- **Physical Device / Emulator QA:** Pending on a machine with Android Studio / Xcode and physical devices.
