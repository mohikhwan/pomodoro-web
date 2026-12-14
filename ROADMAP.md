# Future Development Roadmap & Feature Ideas

This document outlines possible features and enhancements designed to fit naturally into the modular, offline-first Next.js Liquid Glass architecture (`src/lib/`, `src/hooks/`, `src/components/`).

---

## Completed
- [x] **Mode-Switch Confirmation Alert** ([#1](https://github.com/mohikhwan/pomodoro-web/issues/1)): Liquid Glass confirmation dialog (`ModeSwitchDialog`) when switching modes during an active running session (via tabs or `1`–`3` shortcuts), with safe no-op active-tab handling (`src/components/ModeSwitchDialog.tsx`).
- [x] **Document Picture-in-Picture Mini Timer** ([#2](https://github.com/mohikhwan/pomodoro-web/issues/2)): Floating Liquid Glass mini timer window via `window.documentPictureInPicture` with live progress, active task badge, Start/Pause/Reset/Skip controls, keyboard shortcuts, and synced Light/Dark + ambient backdrop styling (`src/hooks/usePictureInPicture.ts`, `src/components/PipTimerView.tsx`).
- [x] **Live Browser Tab Title & Dynamic Favicon** ([#7](https://github.com/mohikhwan/pomodoro-web/issues/7)): Live `document.title` countdown with running/paused/idle states and a throttled, offline-rendered mode-colored progress ring favicon that restores `/icon.svg` when idle (`src/hooks/useTabIndicator.ts`).
- [x] **Local Browser Notifications** ([#4](https://github.com/mohikhwan/pomodoro-web/issues/4)): Opt-in client-side `Notification` API / Service Worker alerts on session completion with test notification trigger, permission state feedback, and `notificationclick` window focus (`src/lib/notifications.ts`).
- [x] **Subtle Timer Ticking & Interaction Audio** ([#9](https://github.com/mohikhwan/pomodoro-web/issues/9)): Optional offline Web Audio synthesized timepiece tick (Focus-only or all sessions, burst-guarded) and subtle tactile feedback for primary timer controls and mode switches (`src/lib/audio.ts`, `src/components/AudioDrawer.tsx`).
- [x] **Fullscreen Zen Mode (`F` shortcut)** ([#6](https://github.com/mohikhwan/pomodoro-web/issues/6)): Distraction-free centered Zen stage with Fullscreen API sync + graceful in-page fallback, enlarged luminous timer ring, and auto-hiding floating playback controls (`src/hooks/useZenMode.ts`, `src/components/PomodoroApp.tsx`).
- [x] **Adaptive System Theme (`Auto`)**: Third glass appearance option positioned between Dark and Light that tracks `prefers-color-scheme` live across the main UI, animated backdrops, flash-free boot script, and Document PiP window (`src/hooks/useResolvedAppearance.ts`, `src/components/SettingsDrawer.tsx`).

---

## 1. Timer & Focus Workflow Enhancements
- **Session Presets / Profiles** ([#8](https://github.com/mohikhwan/pomodoro-web/issues/8)): Quick-switch profiles beyond classic `25/5/15` — e.g., *Deep Work (50/10)*, *Ultradian (90/20)*, *Sprint (15/3)*, plus user-saved custom presets.
- **Overtime / Flowtime Mode:** Optional mode that counts *up* past `00:00` when you are in deep flow instead of forcing a hard stop, or a pure Flowtime stopwatch with proportional break suggestions.
- **Quick +1 / +5 Minute Extension:** One-tap glass pill when under 1 minute remaining to smoothly extend a focus block without resetting.
- **Auto-Pause / Resume on Idle:** Optional gentle prompt or auto-pause if the device wakes from sleep after a long break.

## 2. Offline Audio & Sensory Experience
- **Multi-Layer Soundscape Mixer:** Blend multiple synthesized offline layers simultaneously (e.g., *Soft Rain* + *Brown Noise* + synthesized *Fireplace Crackle* or *Wind Chimes* + *Binaural 40Hz/Alpha Hum*) with per-layer sliders.
- **Auto-Fade Ambient Audio on Breaks:** Automatically soften or mute focus noise during Short/Long Breaks and gently fade it back in when Focus resumes.
- **Haptic Feedback (Mobile):** Gentle `navigator.vibrate()` pulses on session start, pause, and completion on supported mobile browsers.

## 3. Tasks & Lightweight Planning (Still 100% Local)
- **Estimated Pomodoros per Task:** Assign target rounds (e.g., `2/4`) to each task and auto-increment completed rounds when a Focus session finishes on that active task.
- **Drag-and-Drop Task Reordering:** Reorder tasks via pointer/touch drag handles inside `TasksDrawer`.
- **Task Notes / Sub-checklist:** Expandable inline notes per task for jotting quick next steps without leaving the page.
- **JSON Export & Import Backup:** One-click local backup/restore of settings and tasks as a `.json` file (or QR/clipboard transfer) with zero cloud account required.

## 4. Optional Analytics Module (Local-First)
- **Daily & Weekly Focus Log (IndexedDB)** ([#5](https://github.com/mohikhwan/pomodoro-web/issues/5)): Opt-in local history drawer with Daily, Weekly, and Calendar views — stored purely in `IndexedDB` so `localStorage` stays tiny.
- **Session Reflection Tag:** Optional 1-tap mood/focus quality pill (*Deep*, *Steady*, *Distracted*) at the end of a Focus block.

## 5. Liquid Glass Visual & Motion Polish
- **Interactive Pointer Specular Sheen:** Subtle radial highlight on the main glass card that tracks pointer/device tilt (`DeviceOrientationEvent` on mobile) for physical glass realism.
- **Custom User Wallpaper Backdrop:** Allow picking a local image file (stored locally via `IndexedDB` / Blob URL) to sit behind the Liquid Glass surfaces.
- **Breathing Guide on Breaks:** During Short/Long Breaks, gently pulse the inner glass halo in a calm `4-4-4-4` box-breathing rhythm.

## 6. PWA & Cross-Device Quality of Life
- **In-App Update Toast:** Listen for Service Worker `updatefound` events and display a sleek Liquid Glass pill (*"New version ready — Reload"*) when a newer static build is deployed.
- **Install PWA Prompt Pill:** Surface a subtle *"Install App"* button inside Settings when `beforeinstallprompt` fires on supported Chromium browsers.
- **Multi-Language (i18n)** ([#3](https://github.com/mohikhwan/pomodoro-web/issues/3)): Lightweight dictionary module (`src/lib/i18n.ts`) with English, Indonesian, and other locales bundled offline.
- **Optional Peer-to-Peer Sync (Zero Server DB):** Future opt-in local-first sync over WebRTC or encrypted static file sync (e.g., browser File System Access API to a synced folder) if multi-device state is ever desired.
