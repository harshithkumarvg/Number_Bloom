# Number Bloom

**Number Bloom** is an offline-first 4×4 number puzzle mobile game built with **Angular 22 (standalone, zoneless) + Ionic Framework 9 + Capacitor 9**, monetized with **Google AdMob (`@capacitor-community/admob` v9)**, and paired with an optional **Node.js + Express + MongoDB** leaderboard/cloud-sync backend in `server/`.

## Features

- **Classic 4×4 Merge Puzzle Engine:** Pure TypeScript engine (`src/app/core/engine/game-engine.ts`) with 90% `2` / 10% `4` spawning, four-direction swipes & keyboard controls (Arrow keys / WASD), single-merge-per-move enforcement, accurate scoring, and game-over detection.
- **Offline-First Local Persistence:** Automatic board state, one-step undo snapshot, best score, player profile, lifetime statistics, and audio/vibration preferences persisted via `@capacitor/preferences`.
- **Fluid UI & Animations:** Cream & purple design system (`#FAF8F1`, `#7559D9`), GPU-composited `translate3d` tile sliding, spawn/merge keyframe animations, safe-area support, and responsive layout from small phones to tablets.
- **Audio & Haptics:** Procedural Web Audio API sound effects + gentle ambient music loop (zero external audio asset failures) and native Capacitor Haptics.
- **Google AdMob + UMP Consent:** Consent-gated SDK initialization, reserved bottom Adaptive Banner slot, frequency-capped Interstitial ads (3 completed games + 120s cooldown), and verified Rewarded Video ads for extra Undo and Game Over Second Chance.
- **Optional MEAN Backend (`server/`):** Express + Mongoose REST APIs with Helmet, CORS, rate limiting, JWT authentication, and server-side score validation.

## Verified Tech Stack

| Layer | Technology / Version |
|---|---|
| Frontend | Angular `^22.1.0` (`@angular/core@22.3.3`), Ionic `@ionic/angular@9.1.0`, Ionicons `8.1.1`, RxJS `7.8.2`, TypeScript `6.0.3` |
| Native Runtime | Capacitor `9.2.0` (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`) |
| Native Plugins | `@capacitor-community/admob@9.1.0`, `@capacitor/preferences@9.0.2`, `@capacitor/haptics@9.0.0`, `@capacitor/app@9.0.2`, `@capacitor/splash-screen@9.0.2`, `@capacitor/status-bar@9.0.2` |
| Testing | Vitest `4.1.12` (Frontend & Backend) + Supertest `7.0.0` (Backend API) |
| Optional Backend | Node.js `24.16.0`, Express `4.21.2`, Mongoose `8.9.5`, Helmet `8.0.0`, express-rate-limit `7.5.0`, JWT |

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── engine/       # Pure 4x4 game logic + Vitest suite
│   │   │   ├── models/       # Tile, GameState, Player interfaces
│   │   │   └── services/     # Game, Score, Storage, Audio, Settings, Ads, Leaderboard
│   │   ├── features/         # Lazy-loaded screens: splash, home, game, settings, statistics, leaderboard, profile
│   │   └── shared/           # TileBoard, BrandLogo, BannerAdSlot, SwipeDirective
│   ├── assets/               # Original SVG logo and app icon
│   ├── environments/         # Dev (test AdMob IDs) & Prod template
│   ├── theme/variables.scss  # Design tokens
│   └── global.scss           # Ionic styles & layout utilities
├── android/                  # Capacitor Android project (minSdkVersion 26)
├── ios/                      # Capacitor iOS project (iOS 16+ SPM)
├── server/                   # Optional Express + MongoDB REST API
└── docs/                     # Build, AdMob, privacy, and publishing guides
```

## Quick Start

### 1. Frontend (Web Preview)

```bash
npm install
npm start
```

Open `http://localhost:4200` in your browser. Swipe on the board or use Arrow keys / WASD.

### 2. Run Tests & Production Build

```bash
# Frontend unit tests (Vitest)
npx ng test --watch=false

# Frontend production build
npm run build

# Backend unit & API integration tests
npm --prefix server test
```

### 3. Native Mobile Sync

```bash
npm run build
npx cap sync android
# On macOS (or Windows with Developer Mode enabled for SPM symlinks):
npx cap sync ios
```

### 4. Optional Backend Server

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm start
```

## Documentation

- [Development Report](docs/development-report.md)
- [Android Build & Play Store Guide](docs/android-build.md)
- [iOS Build & App Store Guide](docs/ios-build.md)
- [Google AdMob & UMP Setup](docs/admob-setup.md)
- [Privacy & Publishing Checklist](docs/privacy-and-publishing-checklist.md)

## Milestone Status

| Phase | Status |
|---|---|
| 1–2. Scaffold, Dependencies & Design System | Complete |
| 3–6. UI/UX, Engine, Persistence, Animations & Audio | Complete |
| 7–8. Android Project & AdMob / UMP Integration | Complete (needs local Android Studio / JDK to compile `.aab`) |
| 9. Optional MEAN Backend & Tests | Complete |
| 10. Frontend & Backend Unit/Integration Tests | Complete |
| 11. iOS Project Integration | Generated & configured (needs macOS + Xcode to archive) |
| 12–14. Store Compliance Docs & Checklists | Complete (store accounts & binary upload are manual release steps) |
