<div align="center">

<img src="docs/logo.png" alt="CR Desk logo" width="128" height="128">

# CR Desk

**6th Semester class routine announcements for Finance and Banking, in one tap.**

Pick the date, adjust the classes, generate a ready-to-send WhatsApp announcement.
One TypeScript codebase for both: the website and the fully offline Android app always show the same routine, teachers, classrooms and announcement format.

[![CI](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/ci.yml)
[![Android APK](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/android.yml/badge.svg)](https://github.com/SudiptoKumar/CR-Dashboard/actions/workflows/android.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=white)
![Website](https://img.shields.io/badge/Website-live-D63A1F)
![Offline](https://img.shields.io/badge/Works-100%25%20offline-D63A1F)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

## Get it

- **Website (Android, iPhone, desktop)** - [crdesk.netlify.app](https://crdesk.netlify.app/) in any browser; same information as the app, always up to date
- **Android app** - install the signed APK from the GitHub Actions build / release; fully offline, no user permissions
- **iPhone / iPad** - open the website in Safari, tap **Share**, then **Add to Home Screen**. CR Desk installs with its own icon and name and opens full-screen like an app. (A native iOS build would need a Mac with Xcode and a paid Apple Developer account, so the Home Screen install is the free route.)

## Screenshots

<p align="center">
  <img src="docs/screenshots/phone-loading.png" alt="CR Desk loading screen" width="240">
  <img src="docs/screenshots/phone-routine.png" alt="Routine mode" width="240">
  <img src="docs/screenshots/phone-generated.png" alt="Generated announcement preview" width="240">
  <img src="docs/screenshots/phone-manual.png" alt="Manual mode" width="240">
</p>

<p align="center">
  <img src="docs/screenshots/desktop.png" alt="CR Desk on desktop" width="720">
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
- **Copy and WhatsApp** - one-tap copy, or share straight into the WhatsApp app (native share intent, no wa.me website route)
- **Fully offline Android app** - routine, fonts and logic are bundled in the APK; the Android build asks for no runtime permissions at all (no INTERNET, no storage, no notifications; only the normal VIBRATE permission for haptic feedback)
- **Website and app in sync** - both are built from the same `src/data.ts`, so a routine change updates both together
- **Native Android feel** - same cream theme across the whole screen with the status bar visible (time/battery info kept, dark icons on cream, no black bar), one white loading screen with the logo and CR Desk text for 1 second, then the interface, launcher icon and back-button handling (closes the picker or popover first)
- **Haptic feedback** - a different light vibration for every action: generate, copy, WhatsApp, toggles, mode switch, date/classroom steps, teacher select, cancel, add/remove class and time picker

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
- `android/` - Capacitor Android project (package `io.github.sudiptokumar.crdesk`)
- `assets/` - original CR Desk logo and loading artwork supplied for the app
- `public/manifest.webmanifest` - Home Screen install info for iPhone and Android browsers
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
- No network requests - the Android app declares no INTERNET or other user permission
- Nothing leaves the device except the announcement you choose to copy or send to WhatsApp

## Author

**Sudipto Kumar (Karn)** - BBA Finance and Banking, PSTU

- GitHub: [SudiptoKumar](https://github.com/SudiptoKumar)
- Portfolio: [sudiptokumar.vercel.app](https://sudiptokumar.vercel.app)


## Make your own semester APK (no fork)

Anyone can produce their own semester version from this repository:

1. Click **Use this template** on GitHub and create your own copy. No fork needed.
2. Open `src/data.ts` in the GitHub web editor and change only that file: rooms, teacher names, timetable day/time/subject/teacher.
3. Go to the **Actions** tab, open **Build my semester APK**, click **Run workflow**. You can also type your app name and semester label there.
4. When the run finishes, download the **CR-Desk-my-semester-APK** artifact and install it on Android.

Website and app always show the same information because both build from the same `src/data.ts`.

## License

[MIT](LICENSE)
