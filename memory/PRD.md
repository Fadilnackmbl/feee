# Sky Dash — Product Requirements Document

## Overview
Sky Dash is a casual mobile arcade game (Expo / React Native) where the player taps to flap a paper-plane through a sky filled with obstacle pipes. The app includes a one-time welcome popup with a CTA that opens the developer's portfolio URL in the device browser.

## Goals
- Deliver a genuinely playable, non-trivial game that passes the Google Play **Minimum Functionality** policy.
- Include all legal screens (Terms, Privacy) required for Play Console review.
- Expose a single, clearly-labeled external link via a welcome popup — shown **once** per install.

## Non-Goals
- This app is NOT a pure WebView shell. A WebView wrapper that only forwards to an external site would be rejected by Play. Sky Dash is a real native game.
- No account system, no remote storage, no ads, no analytics, no tracking.

## Core Features

### 1. Tap-to-Jump Game Loop
- Single tap anywhere flaps the player upward (`JUMP_VELOCITY = -10.5`).
- Gravity (`0.55`) pulls the player down each frame via `requestAnimationFrame`.
- Pipes spawn every 1.5s at a randomized gap height and scroll left at constant speed.
- Score increments by 1 each time the player passes a pipe.
- Collision with floor, ceiling, or any pipe ends the run.
- Player tilts proportionally to vertical velocity.

### 2. Welcome Popup (one-time)
- Shown ~600ms after the menu first renders (mimicking a post-splash welcome).
- Two buttons: **Visit Portfolio** (opens `https://example.com` via `Linking.openURL`) and **Maybe Later**.
- Disclosure line: "Opens an external website in your browser."
- Both buttons set `@skydash/popup_shown_v1 = true` in AsyncStorage so the popup never reappears.

### 3. High Score Persistence
- Best score stored locally via `@/src/utils/storage` (AsyncStorage backed).
- Displayed in the header pill and on the Game Over card.

### 4. Legal Screens (Play Store compliance)
- `/terms` — Terms of Service (acceptance, license, acceptable use, external links, IP, disclaimers, liability, changes, contact).
- `/privacy` — Privacy Policy (no PII collected, no analytics, only local storage of high score & popup flag, external-link disclosure, no permissions).
- Linked from the bottom footer on the home screen, presented modally.

## Technical Notes
- Stack: Expo Router 6, React Native 0.81, Reanimated 4 (Animated API used for tilt), expo-linear-gradient, @expo/vector-icons (Ionicons).
- Storage: `@/src/utils/storage` (never imports AsyncStorage directly).
- No backend calls — the FastAPI scaffold is untouched (game is fully offline).
- All text in `<Text>`; styles via `StyleSheet.create`. No HTML, no CSS files.

## Play Store Readiness Checklist
- [x] Substantive functionality (real game, not a webview shell)
- [x] Privacy Policy screen
- [x] Terms of Service screen
- [x] External-link disclosure before redirect
- [x] No sensitive permissions requested
- [x] No misleading metadata (app name, icon, description match the game)
- [x] Dark theme assets, portrait orientation locked

## Configuration
- `app.json` → `name: "Sky Dash"`, `package: com.skydash.game`, dark UI style.
- Replace `PARTNER_URL` constant in `/app/frontend/app/index.tsx` before production with the actual portfolio URL.
