# Pomodoro

An offline-first, single-page **Liquid Glass** Pomodoro timer built with Next.js (Static Export), Tailwind CSS v4, TypeScript, and Web Audio API. Requires **zero APIs**, **zero database connections**, and **zero external runtime network requests**.

## Highlights

- **100% Offline PWA:** Exported statically via `output: "export"` with an auto-generated content-hashed Service Worker (`scripts/generate-sw.mjs`) that precaches every HTML, JS, CSS, manifest, and icon asset for full offline reloads.
- **Liquid Glass Aesthetic & Adaptive System Theme:** Layered translucent surfaces (`backdrop-filter`), specular inner rim highlights, subtle SVG refraction filter, **Dark / Auto (System) / Light** glass theme selector with flash-free boot, and 4 animated ambient backdrops (**Aurora**, **Ocean**, **Dusk**, **Minimal**).
- **Drift-Free Pomodoro Timer & Safety Guards:** Timestamp-based countdown for Focus, Short Break, and Long Break with customizable durations, long-break interval, auto-start toggle, subtle red Liquid Glass confirmation alert before switching modes mid-session, and a window-close (`beforeunload`) guard while a session is active.
- **Document Picture-in-Picture & Fullscreen Zen Mode:** Pop out a floating always-on-top Liquid Glass mini timer (`M`) synced live with the main window, or enter distraction-free Fullscreen Zen Mode (`F`) with an enlarged timer ring and auto-hiding controls.
- **Live Browser Tab Title & Dynamic Favicon:** Displays live running/paused countdowns in `document.title` and renders a throttled, mode-colored progress ring favicon directly via client-side `<canvas>`.
- **Offline Synthesized Audio & Local Notifications:** Real-time Web Audio API completion chimes (*Liquid Glass*, *Soft Bell*, *Warm Marimba*, *Calm Bowl*), seamless ambient focus soundscapes (*Soft Rain*, *Brown Noise*, *Pink Noise*), optional burst-guarded timer ticking (*Focus only* or *All sessions*), tactile button & mode-switch cues (enabled by default at 70%), and opt-in client-side browser notifications with an in-app Liquid Glass banner fallback.
- **Local Focus Tasks & Ergonomics:** Pin an active focus task to the timer card (persisted in `localStorage`), keep the display awake with Screen Wake Lock, and control everything via keyboard shortcuts (`Space`, `R`, `1`–`3`, `T`, `F`, `M`, `Esc`).

## Project Structure

```text
├── public/
│   ├── manifest.webmanifest       # Installable PWA manifest
│   ├── icon.svg / icon-*.png      # Liquid Glass vector & raster PWA icons
│   └── sw.js                      # Dev fallback Service Worker + notificationclick
├── scripts/
│   ├── generate-sw.mjs            # Post-build static precache SW generator
│   └── generate-icons.mjs         # Zero-dependency PNG icon generator
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Metadata, PWA links & flash-free theme boot
│   │   ├── page.tsx               # Single-page entry
│   │   └── globals.css            # Tailwind v4 + Liquid Glass CSS tokens
│   ├── components/
│   │   ├── PomodoroApp.tsx        # Root state orchestrator, shortcuts & portals
│   │   ├── TimerRing.tsx          # Circular progress gauge (card & Zen sizing)
│   │   ├── AmbientBackdrop.tsx    # 4 Light/Dark animated ambient backdrops
│   │   ├── LiquidGlassFilter.tsx  # Inline SVG refraction filter
│   │   ├── GlassDrawer.tsx        # Reusable frosted glass drawer
│   │   ├── ModeSwitchDialog.tsx   # Subtle red confirmation alert on mode switch
│   │   ├── PipTimerView.tsx       # Document PiP floating mini timer view
│   │   ├── TasksDrawer.tsx        # Local task list drawer
│   │   ├── AudioDrawer.tsx        # Ambient noise, chimes, tick & UI audio drawer
│   │   └── SettingsDrawer.tsx     # Durations, behavior, theme & shortcuts drawer
│   ├── hooks/
│   │   ├── usePomodoroTimer.ts    # Drift-free timestamp countdown hook
│   │   ├── usePictureInPicture.ts # Offline Document PiP lifecycle & CSS sync hook
│   │   ├── useResolvedAppearance.ts # Live prefers-color-scheme resolution hook
│   │   ├── useTabIndicator.ts     # Live tab title & dynamic canvas favicon hook
│   │   ├── useWakeLock.ts         # Screen Wake Lock API hook
│   │   └── useZenMode.ts          # Fullscreen Zen Mode & pointer-idle hook
│   ├── lib/
│   │   ├── audio.ts               # Offline Web Audio synthesizer
│   │   ├── defaults.ts            # Default settings & option catalogs
│   │   ├── notifications.ts       # Client-side local browser notifications helper
│   │   └── storage.ts             # Sanitized localStorage persistence
│   └── types/
│       └── pomodoro.ts            # Shared TypeScript interfaces
└── ROADMAP.md                     # Completed milestones & future dev ideas
```

## Changelog

### v0.2.0 (2026-12-14)
- **Document Picture-in-Picture Mini Timer ([#2](https://github.com/mohikhwan/pomodoro-web/issues/2)):** Added a floating always-on-top Liquid Glass mini timer (`M` shortcut) with inline offline CSS sync, live progress, active task badge, playback controls, and safe `pagehide` teardown.
- **Fullscreen Zen Mode ([#6](https://github.com/mohikhwan/pomodoro-web/issues/6)):** Added distraction-free Zen Mode (`F` shortcut) with Fullscreen API sync, graceful in-page fallback, enlarged `TimerRing`, and auto-hiding floating controls.
- **Live Browser Tab Title & Dynamic Favicon ([#7](https://github.com/mohikhwan/pomodoro-web/issues/7)):** Added live running/paused tab countdowns and a throttled client-side canvas progress ring favicon that restores `/icon.svg` when idle.
- **Mode-Switch Confirmation Alert ([#1](https://github.com/mohikhwan/pomodoro-web/issues/1)):** Added a subtle crimson Liquid Glass confirmation dialog before resetting a running session on mode change (tabs, `1`–`3` shortcuts, and PiP), plus safe no-op active-tab clicks and a `beforeunload` window-close guard for active/paused sessions.
- **Local Browser Notifications ([#4](https://github.com/mohikhwan/pomodoro-web/issues/4)):** Added opt-in client-side session completion notifications (desktop-first `new Notification` + active Service Worker fallback, unique per-dispatch tags, `notificationclick` window focus, test alert button, and an in-app Liquid Glass toast banner).
- **Subtle Timer Ticking & UI Interaction Audio ([#9](https://github.com/mohikhwan/pomodoro-web/issues/9)):** Added synthesized offline clock ticking (*Focus only* / *All sessions*, burst-guarded) and tactile button/mode-switch audio cues (active by default at 70% volume).
- **Adaptive System Theme (`Auto`) & UX Contrast Polish:** Added `Auto` theme mode between Dark and Light tracking `prefers-color-scheme` live, `T` shortcut for Focus Tasks, green ON toggle switches, and high-contrast selected option badges across Theme, Audio, and Focus Tasks in both Light and Dark modes.

### v0.1.0 (2026-12-12)
- Initial offline-first Liquid Glass Pomodoro PWA with Next.js Static Export (`output: "export"`), auto-generated precache Service Worker, drift-free Focus/Short/Long Break timer, 4 animated ambient backdrops (Dark/Light), synthesized Web Audio chimes & ambient noise (Soft Rain, Brown Noise, Pink Noise), local Focus Tasks (`localStorage`), keyboard shortcuts, and Screen Wake Lock.

## Development & Offline Build

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Typecheck
npm run typecheck

# Build static export (out/) + generate full offline precache Service Worker (out/sw.js)
npm run build

# Preview the offline production static build locally
npm run start
```

### Testing Offline Mode

1. Run `npm run build && npm run start` and open `http://localhost:3000`.
2. Open DevTools → **Application → Service Workers** and confirm `sw.js` is activated.
3. Toggle **Offline** in DevTools Network tab (or disconnect Wi-Fi) and hard-reload — the app, backdrops, tasks, settings, chimes, and ambient audio continue working with zero network access.

## Future Development

See [ROADMAP.md](./ROADMAP.md) for completed milestones and modular ideas planned for future development.
