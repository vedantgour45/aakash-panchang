# Architecture — Akash Panchang

A cinematic 3D solar system woven with the Vedic Panchang and live astronomy
data. This document explains **what every part of the app is and what it's for**.
For *where the data comes from*, see [logic.md](./logic.md). For the visual
design system, see [DESIGN.md](./DESIGN.md).

---

## 1. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **React 19** + **TypeScript** | Component model, type safety |
| Build tool | **Vite 8** (Rolldown) | Fast dev server + bundling; manual chunks for heavy 3D libs |
| Styling | **Tailwind CSS 4** + CSS custom properties | Utility classes on top of a tokenized design system |
| 3D | **three.js** + **@react-three/fiber** + **@react-three/drei** | Declarative WebGL scene graph |
| Post-processing | **@react-three/postprocessing** | Bloom on the solar system |
| Animation | **Framer Motion** (UI) + **GSAP** (camera tweens) | UI transitions vs. timeline-based camera flights |
| State | **Zustand** | Small global stores, no boilerplate |
| Data fetching | **@tanstack/react-query** + **axios** | Caching, retries, dedup for all network calls |
| Routing | **react-router-dom 7** | Client-side routes |
| Astronomy / Panchang | **@ishubhamx/panchangam-js**, **astronomia** | Local, offline panchang + ephemeris math |
| Particles | **@tsparticles** | (available; lightweight FX) |
| Icons | **lucide-react** | Single icon library across the whole app |
| Audio | **Web Audio API** (hand-rolled) | Synthesised ambient + chimes, no asset files |

Fonts: **Marcellus** (display), **Spectral** (body), **JetBrains Mono** (data),
**Tiro / Noto Sans Devanagari** (Sanskrit) — loaded in `index.html`.

---

## 2. Top-level flow

```
main.tsx
 └─ QueryClientProvider (react-query)
     └─ App  →  BrowserRouter  →  AppShell
         ├─ useGeolocationInit()        (asks for location on load)
         ├─ <LoadingScreen/>            (non-landing routes only)
         ├─ <CosmicCursor/>             (landing only)
         ├─ <HUDRoot/>                  (top nav + controls, all routes)
         ├─ <Routes>                    (lazy-loaded pages)
         └─ <IntroOverlay/>             (landing only — cover + loader)
```

- **`AppShell`** sets the theme (`data-theme="cosmos"` on landing, `paper`
  elsewhere) and the cosmic cursor flag, and decides which chrome to render.
- All non-landing pages are **lazy-loaded** (`React.lazy`) so the heavy 3D bundle
  only loads for the cosmos hero.

### Routes

| Path | Page | Purpose |
|---|---|---|
| `/` | `LandingPage` | The cinematic 3D solar system (hero) |
| `/panchang` | `PanchangPage` | Full daily Vedic almanac for a chosen date |
| `/visualizer` | `VisualizerPage` | Step-by-step 3D explainers (eclipses, phases, tides, seasons) |
| `/calendar` | `CalendarPage` | Month grid of tithis/festivals; click a day for detail |
| `/nakshatra` | `NakshatraPage` | Interactive 27-mansion lunar wheel |
| `/festivals` | `FestivalsPage` | Compact festival timeline by month/tradition |
| `/sky-today` | `SkyTonightPage` | Live sky: visible planets, rise/set, today's events, weather, NASA APOD |

---

## 3. Folder map (`src/`)

```
src/
├─ App.tsx               App shell, routes, chrome orchestration
├─ main.tsx              React root + react-query client
├─ pages/                One file per route (see table above)
├─ components/
│  ├─ canvas/            Everything inside the landing R3F <Canvas>
│  ├─ visualizer/        3D scenes + step data for the Visualizer page
│  ├─ calendar/          Month grid, day cell, day-detail modal, moon strip
│  ├─ hud/               Fixed UI over the scene (nav, logo, pickers, panels)
│  ├─ ui/                Reusable presentational pieces (cards, skeletons…)
│  ├─ cursor/            CosmicCursor (landing custom cursor)
│  └─ SoundEffects.tsx   Non-visual audio controller (landing)
├─ hooks/                react-query + behavioural hooks (one concern each)
├─ services/             Network/compute layer (panchang, NASA, weather…)
│  └─ providers/         Optional 3rd-party panchang APIs (scaffolding, unused)
├─ store/                Zustand global stores
├─ data/                 Static reference tables (planets, nakshatras, tithis…)
├─ lib/                  Pure helpers (defaults, moonPhase math, sound, three/)
├─ types/                Shared TypeScript types
└─ styles/               tokens.css · globals.css · animations.css
```

---

## 4. The 3D landing scene (`components/canvas/`)

`SolarSystemScene.tsx` mounts the R3F `<Canvas>` and composes everything:

| Component | Role |
|---|---|
| `SolarSystemScene` | Canvas setup (DPR, tone mapping, fog), lights, composition |
| `Sun` | Plasma-shader core + point lights + Hindi/English label |
| `Planet` | Generalised orbiting planet: texture sphere, atmosphere glow, hover/select states, orbit ring; mounts Moon + ISS for Earth |
| `Earth` | Custom day/night terminator shader (alternative Earth) |
| `Moon` | Orbits Earth, tidally-locked spin, label |
| `SaturnRings` / `PlanetaryRings` | Textured + procedural ring systems |
| `AsteroidBelt` | Instanced asteroids (count scales down on low-power devices) |
| `SpaceDust` / `InteractiveStars` / `MilkyWayBox` | Layered depth + mouse-reactive starfield |
| `ParallaxLayer` | Wraps background layers; sways with the mouse **without touching the camera** (so OrbitControls keep working) |
| `CinematicLandingCamera` | One-time GSAP intro flight; skipped if a planet is pre-selected; StrictMode-safe |
| `SceneCamera` | Listens to `selectedPlanet` and GSAP-flies the camera to it |
| `ZoomController` | Wheel → zoom-to-cursor; registers OrbitControls into `useSceneStore` |
| `PostProcessing` | Bloom |

**Camera interaction model:** `OrbitControls` owns the camera (drag to rotate);
`ZoomController` adds wheel zoom; `ParallaxLayer` moves only the background.
Camera-mutating effects were deliberately removed to avoid fighting OrbitControls.

---

## 5. HUD layer (`components/hud/`)

Fixed UI rendered above the canvas/pages by `HUDRoot`:

- **`AppLogo`** — wordmark + live IST clock (compact on inner pages).
- **`NavPills`** — primary route navigation.
- **`LocationPicker`** — current location pill + city search + "use my location".
- **`SoundToggle`** — mute/unmute (persisted).
- **`CameraControlsHUD`** — "NAVIGATE" zoom/pan/reset (landing only).
- **`PlanetCard`** — slide-in detail panel when a planet is selected (landing).
- **`TodayEvents`** — "Today" events modal (festivals/muhurtas/solar weather), now shown on the **Sky Today** page.
- **`TodayPanchang` / `SkyTonight` / `SolarActivity` / `LiveFeedDrawer`** — supporting data widgets.

The top-right controls (sound, location, NAVIGATE) share one pill style.

---

## 6. Visualizer (`components/visualizer/` + `pages/VisualizerPage.tsx`)

A **registry-driven** stepper. `VisualizerPage` holds a list of `VizDef`
entries `{ meta, steps, Scene, metric, Inset? }` and renders the chrome
(Play/Labels/step nav/metric meter). Each scene is an isolated R3F component:

| Scene | Teaches |
|---|---|
| `MoonPhaseScene` | The lunar cycle (real sunlight drives the lit limb) + Earth-view inset |
| `TidesScene` | Two tidal bulges, twice-daily highs/lows, spring vs neap |
| `SeasonsScene` | Earth's 23.5° axial tilt → solstices & equinoxes |
| `EclipseScenes` | Solar + lunar eclipse geometry (umbra/penumbra cones) |

`shared.tsx` holds the common 3D primitives (Sun/Earth/Moon bodies, orbit
rings, labels, lighting, smooth camera) reused by every scene.

---

## 7. State (`store/`, Zustand)

| Store | Holds |
|---|---|
| `useAppStore` | `viewMode`, transition flag, live-feed drawer |
| `useSolarSystemStore` | `selectedPlanet`, `hoveredPlanet`, `isFlying`, `triggerFlyTo()` |
| `useSceneStore` | The live `OrbitControls` instance (bridge from Canvas to HUD) |
| `useCalendarStore` | Calendar UI state |
| `useLocationStore` | Coords/city/country/status; persists manual choice to `localStorage` |
| `useSoundStore` | `muted` (persisted) |

---

## 8. Styling system (`styles/`)

- **`tokens.css`** — the single source of truth: surface-lift scale
  (`--canvas → --surface-1/2/3`), ink scale, accent colors, a **z-index scale**
  (`--z-canvas … --z-intro`), spacing, radius, typography, and font tokens.
- **`globals.css`** — Tailwind import, `@theme` bridge to expose tokens as
  Tailwind colors/fonts, base element styles, `.eyebrow` / `.display-xl`
  utilities, scrollbar, reduced-motion.
- **`animations.css`** — keyframes.

Every overlay references the z-index tokens (no hard-coded `z-[...]`), so
modals, popovers, the loader, and the 3D `<Html>` labels never collide. The
landing wraps the scene in `isolation: isolate` to contain drei's high-z labels.

---

## 9. Performance & resilience notes

- Heavy libs are split into their own chunks (`vite.config.ts` manualChunks).
- Pages are lazy-loaded; the landing's intro doubles as the loader.
- Particle/asteroid counts scale down on low-core / low-memory devices.
- Every network call goes through react-query (caching + retry) and a service
  function that returns a safe fallback on failure, so the UI degrades quietly.
- `prefers-reduced-motion` disables the mouse parallax and dampens animations.
