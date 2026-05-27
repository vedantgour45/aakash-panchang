# 🌌 Akash Panchang — Cosmic Calendar

> An immersive, movie-like **3D solar system** woven with the **Vedic Panchang**
> and live astronomical data. Explore the planets in real time, read the daily
> almanac for your location, learn how eclipses, tides, moon phases and seasons
> work through interactive 3D visualizers, and check tonight's sky.

Built with React + TypeScript + three.js. The landing page is a cinematic WebGL
hero; the rest of the app is a tokenized, glassy dark UI.

---

## ✨ Features

- **Cinematic 3D solar system** — textured planets on real orbits, plasma-shader
  Sun, Saturn rings, asteroid belt, ISS tracker, mouse parallax, and a one-time
  cinematic camera intro. Drag to orbit, scroll to zoom, click a planet for facts.
- **Daily Panchang** — tithi, nakshatra, yoga, karana, vara, masa, ritu, ayana,
  samvat, sunrise/sunset, muhurtas (Abhijit/Brahma…), inauspicious windows
  (Rahu/Yamaganda/Gulika Kalam, Varjyam), Choghadiya, Disha Shoola, Panchak,
  planetary positions and special yogas — **computed on-device**, no API needed.
- **Interactive Visualizers** — step-by-step 3D explainers for **Moon Phases,
  Tides, Seasons, Solar & Lunar Eclipses**, each with narration and a metric meter.
- **Calendar** — month grid of tithis/festivals; click any day for a detailed
  modal with an accurate moon-phase glyph.
- **Nakshatra Wheel** — interactive 27-mansion lunar wheel.
- **Cosmic Timeline (Festivals)** — Hindu + Islamic + national observances by month.
- **Sky Today** — live visible planets, rise/set times, a Sun & Moon timeline,
  today's events, local weather, and NASA's Astronomy Picture of the Day.
- **Location-aware** — asks for browser geolocation on open, with a searchable
  city picker (Open-Meteo). Falls back to Mumbai if detection is unavailable.
- **Ambient sound** — synthesised cosmic drone + interaction chimes (Web Audio,
  no asset files), with a persisted mute toggle.

---

## 🛠️ Tech stack

| Area | Technology |
|---|---|
| Framework | **React 19** + **TypeScript** |
| Build tool | **Vite 8** |
| 3D / WebGL | **three.js**, **@react-three/fiber**, **@react-three/drei**, **@react-three/postprocessing** |
| Animation | **Framer Motion** (UI), **GSAP** (camera flights) |
| Astronomy / Panchang | **@ishubhamx/panchangam-js**, **astronomia** |
| State | **Zustand** |
| Data fetching | **@tanstack/react-query** + **axios** |
| Routing | **react-router-dom 7** |
| Styling | **Tailwind CSS 4** + CSS design tokens |
| Icons | **lucide-react** |
| Audio | **Web Audio API** (hand-rolled) |
| Fonts | Marcellus (display), Spectral (body), JetBrains Mono (data), Tiro / Noto Sans Devanagari (Sanskrit) |

---

## 🚀 Getting started

**Prerequisites:** Node.js 20+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Set up environment (optional — works without keys)
cp .env.example .env
#    then add a free NASA key if you want (see below)

# 3. Start the dev server
npm run dev

# 4. Production build / preview
npm run build
npm run preview
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server (HMR) |
| `npm run build` | Type-check (`tsc -b`) + production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## 🔑 Environment variables

The app runs **with no configuration** — the Panchang is computed locally and all
other APIs are keyless or fall back gracefully. The one key worth setting:

| Variable | Used for | Required? |
|---|---|---|
| `VITE_NASA_API_KEY` | APOD, solar flares, geomagnetic storms, NEOs | Recommended — `DEMO_KEY` works but is rate-limited (free key at [api.nasa.gov](https://api.nasa.gov)) |
| `VITE_DEFAULT_LAT/LON/TZ/CITY/COUNTRY` | Last-resort fallback location (Mumbai) | No |
| Other `VITE_*` (Aladhan/NOAA base URLs, optional panchang providers) | Overrides / optional providers | No |

> ⚠️ `VITE_*` variables are embedded into the public client bundle at build time.
> Don't put secrets here; restrict the NASA key to your domain if needed.

See [`.env.example`](./.env.example) for the full annotated list.

---

## 🧭 Data sources

| Data | Source | Key? |
|---|---|---|
| Panchang / calendar / festivals | **Computed locally** via `@ishubhamx/panchangam-js` | — |
| Weather (current + 7-day) | Open-Meteo | none |
| City search / reverse geocode | Open-Meteo / BigDataCloud | none |
| APOD, DONKI, NeoWs | NASA | NASA key (DEMO_KEY fallback) |
| Solar wind, K-index | NOAA SWPC | none |
| Hijri date & Islamic holidays | Aladhan | none |
| ISS position | Open-Notify | none (HTTP — degrades on HTTPS hosts) |

Full mapping in [`docs/logic.md`](./docs/logic.md).

---

## 📁 Project structure

```
src/
├─ pages/         One file per route (Landing, Panchang, Visualizer, …)
├─ components/
│  ├─ canvas/     The 3D solar-system scene (R3F)
│  ├─ visualizer/ Stepped 3D explainer scenes + data
│  ├─ calendar/   Month grid, day cell, day-detail modal
│  ├─ hud/        Fixed UI over the scene (nav, logo, pickers, panels)
│  └─ ui/         Reusable presentational components
├─ hooks/         react-query + behavioural hooks
├─ services/      Network / compute layer (panchang, NASA, weather…)
├─ store/         Zustand global stores
├─ data/          Static reference tables (planets, nakshatras, …)
├─ lib/           Pure helpers (defaults, moon-phase math, sound)
├─ types/         Shared TypeScript types
└─ styles/        tokens.css · globals.css · animations.css
```

---

## 🧱 Routes

| Path | Page |
|---|---|
| `/` | Cosmos — the 3D solar system hero |
| `/panchang` | Daily Vedic almanac |
| `/visualizer` | Interactive 3D explainers |
| `/calendar` | Month grid + day detail |
| `/nakshatra` | 27-mansion lunar wheel |
| `/festivals` | Cosmic timeline of observances |
| `/sky-today` | Live sky, weather & APOD |

---

## ☁️ Deployment (Vercel)

The repo is Vercel-ready (zero config — Vite is auto-detected):

1. Import the repo into Vercel (build `npm run build`, output `dist`).
2. Add `VITE_NASA_API_KEY` (and any optional `VITE_*`) in **Project → Settings →
   Environment Variables** — `.env` is gitignored and won't deploy.
3. [`vercel.json`](./vercel.json) already provides the SPA rewrite (so deep links
   like `/panchang` don't 404) and long-cache headers for `/textures/*`.

> Note: ISS tracking uses an HTTP-only endpoint and is blocked as mixed content
> on HTTPS hosts — it degrades silently; everything else is HTTPS.

---

## 📚 Documentation

- [`docs/architecture.md`](./docs/architecture.md) — what every part of the app is and does
- [`docs/logic.md`](./docs/logic.md) — where all data comes from
- [`docs/DESIGN.md`](./docs/DESIGN.md) — the visual design system
