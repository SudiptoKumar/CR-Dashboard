<div align="center">

<img src="docs/logo.png" alt="Class CR logo" width="128" height="128">

# Class CR

**6th Semester class routine announcements for Finance and Banking, in one tap.**

Pick the date, adjust the classes, generate a ready-to-send WhatsApp announcement.
Built as a fully offline Android app with TypeScript and Capacitor.

[![CI](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/ci.yml)
[![Android APK](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/android.yml/badge.svg)](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/android.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=white)
![Offline](https://img.shields.io/badge/Works-100%25%20offline-2F6B45)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

## Screenshots

<p align="center">
  <img src="docs/screenshots/phone-routine.png" alt="Routine mode" width="240">
  <img src="docs/screenshots/phone-generated.png" alt="Generated announcement preview" width="240">
  <img src="docs/screenshots/phone-manual.png" alt="Manual mode" width="240">
</p>

<p align="center">
  <img src="docs/screenshots/desktop.png" alt="Class CR on desktop" width="720">
</p>

## Features

- **Routine mode** - the fixed 6th Semester Finance and Banking routine for Sunday to Thursday, loaded automatically for the selected date (defaults to tomorrow)
- **Manual mode** - build any day by hand: add classes, remove classes, pick subject and teacher, set the time
- **Date control** - previous / next day stepping plus a native date picker, always shown as DD/MM/YYYY with the weekday
- **Classroom wheel** - swipe, drag, scroll or use arrow keys to choose CR-1 to CR-5 (defaults to CR-3)
- **Teacher selector** - floating popover with the assigned teachers and a "Cancel this class" option
- **2H toggle** - marks a class extended; in Routine mode later classes automatically shift to the new end time
- **Online toggle** - moves a class online with its own time; when every class is online the room becomes Zoom App
- **Wheel time picker** - custom hour / minute / AM-PM wheels, with university hours (09 AM - 04 PM) for manual classes
- **Generate Announcement** - sorted, formatted WhatsApp-ready text with date, room, times, subjects and teacher short names
- **Copy and WhatsApp** - one-tap copy, or open WhatsApp with the announcement pre-filled
- **Fully offline** - routine, fonts and logic are bundled in the app; the Android build asks for no permissions at all
- **Native Android feel** - matching status bar, splash screen, launcher icon and back-button handling (closes the picker or popover first)

## How it works

1. Open the app - tomorrow's routine is already loaded.
2. Change the date, classroom, teacher, 2H or Online state if the day is different.
3. Tap **Generate Announcement**, check the preview, then **Copy** or **WhatsApp**.

Example output:

```text
*CLASS ANNOUNCEMENT*

*Date:* 27 December 2026 (Sunday)
*Room:* `CR-3`
━━━━━━━━━━━━━━━━━

1. `02:00 PM`
*Cost Accounting for Managerial Decision*
_Hasan Sir_
```

## Tech stack

- **TypeScript** (strict mode, `noUncheckedIndexedAccess`) - all app logic, no JavaScript source files
- **Vite** - web build
- **Capacitor** - Android shell with App, Browser, Clipboard, Splash Screen and Status Bar plugins
- **Vitest** - unit tests for time conversion, routine data and the exact announcement format
- **GitHub Actions** - CI on push to main and pull requests, signed release APK builds
- Fonts bundled locally (Inter, Space Grotesk, JetBrains Mono) so the app never needs the network

## Project structure

- `src/data.ts` - rooms, teachers, subjects and the weekly routine
- `src/time.ts` - time and date conversion helpers
- `src/classroom.ts` - classroom wheel selector
- `src/popover.ts` - floating teacher / subject selector
- `src/time-picker.ts` - wheel time picker
- `src/announcement.ts` - announcement text builder
- `src/native.ts` - Capacitor native bridge (copy, WhatsApp, back button, status bar)
- `src/types.ts` / `src/dom.ts` - shared types and typed DOM helpers
- `src/main.ts` - screen rendering and app wiring
- `src/styles.css` - design tokens and all styling
- `android/` - Capacitor Android project (package `io.github.sudiptokumar.classcr`)
- `tests/` - Vitest unit tests
- `scripts/generate-icons.ts` - regenerates launcher icons, splash screens and the README logo

## Run locally

```bash
npm install
npm run dev        # web preview
npm run typecheck  # strict TypeScript check
npm test           # unit tests
npm run build      # production web bundle in dist/
```

## Build the Android APK

```bash
npm run cap:sync   # build web bundle and sync into android/
npm run cap:open   # open in Android Studio
```

Signed release builds run in GitHub Actions (`.github/workflows/android.yml`) using repository secrets for the keystore, so every APK is signed with the same permanent key and installs over the previous version.

## Privacy

- No account, no tracking, no analytics
- No network requests - the Android app declares no INTERNET permission
- Nothing leaves the device except the announcement you choose to copy or send to WhatsApp

## Author

**Sudipto Kumar (Karn)** - BBA Finance and Banking, PSTU

- GitHub: [SudiptoKumar](https://github.com/SudiptoKumar)
- Portfolio: [sudiptokumar.vercel.app](https://sudiptokumar.vercel.app)

## License

[MIT](LICENSE)
