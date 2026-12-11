# Pomodoro

An offline-first, single-page **Liquid Glass** Pomodoro timer built with Next.js (Static Export), Tailwind CSS v4, TypeScript, and Web Audio API. Requires **zero APIs**, **zero database connections**, and **zero external runtime network requests**.

## Highlights

- **100% Offline PWA:** Exported statically via `output: "export"` with an auto-generated content-hashed Service Worker (`scripts/generate-sw.mjs`) that precaches every HTML, JS, CSS, manifest, and icon asset for full offline reloads.
- **Liquid Glass Aesthetic:** Layered translucent surfaces (`backdrop-filter`), specular inner rim highlights, subtle SVG refraction filter, Light/Dark glass toggle, and 4 animated ambient backdrops (**Aurora**, **Ocean**, **Dusk**, **Minimal**).
- **Drift-Free Pomodoro Timer:** Timestamp-based countdown that stays accurate even when tabs go to sleep, with customizable Focus / Short Break / Long Break durations, long-break interval, and auto-start toggle.
- **Offline Synthesized Audio:** Real-time Web Audio API completion chimes (*Liquid Glass*, *Soft Bell*, *Warm Marimba*, *Calm Bowl*) and seamless ambient focus soundscapes (*Soft Rain*, *Brown Noise*, *Pink Noise*) with independent volume sliders.
- **Local Focus Tasks:** Add, complete, pin as the active focus task, and delete tasks — stored strictly in `localStorage`.
- **Ergonomics:** Keyboard shortcuts (`Space`, `R`, `1`, `2`, `3`, `Esc`) and Screen Wake Lock while the timer is running.

## Project Structure

```text
├── public/
│   ├── manifest.webmanifest      # Installable PWA manifest
│   ├── icon.svg / icon-*.png     # Liquid Glass vector & raster PWA icons
│   └── sw.js                     # Dev fallback Service Worker
├── scripts/
│   ├── generate-sw.mjs           # Post-build static precache SW generator
│   └── generate-icons.mjs        # Zero-dependency PNG icon generator
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Metadata, PWA links & flash-free theme boot
│   │   ├── page.tsx              # Single-page entry
│   │   └── globals.css           # Tailwind v4 + Liquid Glass CSS tokens
│   ├── components/
│   │   ├── PomodoroApp.tsx       # Root state orchestrator & shortcuts
│   │   ├── TimerRing.tsx         # Circular progress gauge & cycle dots
│   │   ├── AmbientBackdrop.tsx   # 4 Light/Dark animated ambient backdrops
│   │   ├── LiquidGlassFilter.tsx # Inline SVG refraction filter
│   │   ├── GlassDrawer.tsx       # Reusable frosted glass drawer
│   │   ├── TasksDrawer.tsx       # Local task list drawer
│   │   ├── AudioDrawer.tsx       # Chimes & ambient noise drawer
│   │   └── SettingsDrawer.tsx    # Durations, behavior & theme drawer
│   ├── hooks/
│   │   ├── usePomodoroTimer.ts   # Drift-free timestamp countdown hook
│   │   └── useWakeLock.ts        # Screen Wake Lock API hook
│   ├── lib/
│   │   ├── audio.ts              # Offline Web Audio synthesizer
│   │   ├── defaults.ts           # Default settings & option catalogs
│   │   └── storage.ts            # Sanitized localStorage persistence
│   └── types/
│       └── pomodoro.ts           # Shared TypeScript interfaces
└── ROADMAP.md                    # Possible features for future development
```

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

See [ROADMAP.md](./ROADMAP.md) for modular ideas and planned extension paths that fit cleanly into this offline-first architecture.
