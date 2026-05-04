# Akash Panchang (आकाश पंचांग)
## Complete Project Specification — Design, Architecture & Implementation Prompt

> It contains the full product vision, design system, component specifications, technical architecture, API integrations, folder structure, and scalability guidelines needed to build this project from scratch.

---

## 0. Project Overview

**Akash Panchang** is a production-grade, fully immersive 3D web application that merges a real-time solar system tracker with the Indian Hindu Panchang (calendar system) and global festival data. The user experience is set entirely in 3D space — not a calendar with a space background, but an interface that *lives inside* the cosmos itself.

**Core pillars:**
1. A fully interactive 3D solar system (drag, rotate, zoom, click planets)
2. A live Hindu Panchang engine (Tithi, Nakshatra, Yoga, Karana, Vara)
3. A visually rich festival calendar covering Hindu, Islamic, Christian, Sikh, and National events
4. Real-time space weather, planetary positions, and ISS tracking
5. A "Sky Tonight" feature based on the user's geolocation

**Tagline:** *"The cosmos is your calendar."* / *"आकाश में समय देखो।"*

---

## 1. Design System

### 1.1 Aesthetic Direction

**Mood:** Cosmic luxury. NASA mission control meets an ancient Indian observatory at midnight. Cold infinite deep space meets the warmth of saffron temple firelight. Every screen should feel like floating in space at 3 AM under a sky so clear you can feel the universe breathing.

**Non-negotiable feel:** The first 3 seconds of opening this app must make the user stop and say "wow." Every design decision must serve that singular sensation — vast, ancient, alive.

### 1.2 Color Palette

Define all colors as CSS custom properties in `src/styles/tokens.css`:

```css
:root {
  /* Backgrounds */
  --color-void:        #04030a;  /* Primary canvas — near-black space */
  --color-deep-space:  #0a0818;  /* Secondary surfaces */
  --color-panel-bg:    rgba(8, 7, 18, 0.72); /* Glassmorphism panel base */
  --color-panel-border:rgba(200, 168, 75, 0.18); /* Gold glass border */

  /* Accents */
  --color-gold:        #c8a84b;  /* Primary accent — gold */
  --color-gold-dim:    #7a6430;  /* Muted gold for borders */
  --color-gold-bright: #f5d878;  /* Hover gold */
  --color-solar:       #f57c20;  /* Sun / solar amber */
  --color-saffron:     #e85c20;  /* Hindu festival accent */
  --color-moon-silver: #a8c0d8;  /* Lunar elements */
  --color-moon-bright: #ddeeff;  /* Purnima glow */

  /* Semantic festival colors */
  --color-diwali:      #e8a040;
  --color-holi:        #c060f0;
  --color-navratri:    #c83030;
  --color-eid:         #1a9e88;
  --color-christmas:   #2a9048;
  --color-janmashtami: #4040c8;
  --color-purnima:     #90b8f0;
  --color-ekadashi:    #c8a850;
  --color-eclipse:     #c82020;
  --color-national:    #e8581a;
  --color-astronomical:#4090d0;

  /* Text */
  --color-text-primary:  #f0e8d0; /* Warm cream */
  --color-text-secondary:#9a9080; /* Muted */
  --color-text-tertiary: #5a5448; /* Dimmed */
  --color-text-gold:     #c8a84b;

  /* Spacing scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Glassmorphism */
  --glass-bg:     rgba(8, 7, 18, 0.72);
  --glass-border: rgba(200, 168, 75, 0.18);
  --glass-blur:   blur(16px);
  --glass-shadow: 0 8px 32px rgba(0,0,0,0.6);
}
```

### 1.3 Typography

Import from Google Fonts in `index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400;600;700&family=Noto+Sans+Devanagari:wght@300;400;600&family=Rajdhani:wght@300;400;500;600&display=swap" rel="stylesheet"/>
```

| Role | Font | Weight | Usage |
|---|---|---|---|
| Display / Hero | Cinzel | 300–700 | App name, planet names, section titles, day numbers |
| Sanskrit / Hindi | Noto Sans Devanagari | 300–600 | All Devanagari text, tithi names, festival names in Hindi |
| Data / HUD | Rajdhani | 300–600 | Clocks, distances, API readouts, coordinates, times |
| Body | Rajdhani | 400 | Descriptions, panel body text |

Typography scale in CSS:
```css
--font-display: 'Cinzel', serif;
--font-devanagari: 'Noto Sans Devanagari', sans-serif;
--font-data: 'Rajdhani', sans-serif;

--text-xs:   11px;
--text-sm:   13px;
--text-base: 15px;
--text-lg:   18px;
--text-xl:   22px;
--text-2xl:  28px;
--text-3xl:  36px;
--text-4xl:  48px;
--text-hero: 72px;
```

### 1.4 Glassmorphism Panel System

All 2D UI panels use this consistent treatment. Create a reusable `GlassPanel` component:

```
background: rgba(8, 7, 18, 0.72)
backdrop-filter: blur(16px)
border: 0.5px solid rgba(200, 168, 75, 0.18)
border-radius: 16px
box-shadow: 0 8px 32px rgba(0,0,0,0.6)
```

On panel appear: animate with `scale(0.96) → scale(1)` + `opacity(0) → opacity(1)` using spring physics (tension: 200, friction: 20).

Panel variants:
- `GlassPanel` — standard dark glass
- `GlassPanelGold` — gold border at 0.35 opacity, used for today / selected states
- `GlassPanelAlert` — red-tinted border for solar storm / eclipse alerts

### 1.5 Custom Cursor

Replace the browser cursor globally. A small glowing gold dot (6px diameter, `#c8a84b`, `box-shadow: 0 0 8px #c8a84b`) that follows the mouse with a 40ms lag for a floating feel. Behind it, render 8 previous cursor positions as dots that fade from gold to transparent — creating a luminous comet-tail trail effect.

Implement with a `useCursor` hook + an absolutely positioned `<div>` rendered at the root level, pointer-events: none.

---

## 2. Application Architecture

### 2.1 Tech Stack

| Layer | Technology | Version | Reason |
|---|---|---|---|
| Framework | React | 18.3+ | Concurrent features, Suspense |
| Language | TypeScript | 5.4+ | Full type safety across all modules |
| Build Tool | Vite | 5.x | Fast HMR, optimized production builds |
| 3D Rendering | Three.js | r160+ | Core WebGL engine |
| 3D React Layer | React Three Fiber (R3F) | 8.x | Declarative Three.js in React |
| 3D Helpers | @react-three/drei | latest | OrbitControls, Stars, Environment, etc. |
| 3D Post-processing | @react-three/postprocessing | latest | Bloom, God rays, depth of field |
| Camera Tweens | GSAP | 3.x | Smooth cinematic camera animations |
| 2D Animations | Framer Motion | 11.x | Panel transitions, spring physics |
| Styling | Tailwind CSS | 3.x | Utility classes for layout |
| UI Components | shadcn/ui | latest | Accessible base components, unstyled |
| State Management | Zustand | 4.x | Global app state (view, selected planet, etc.) |
| Server State | TanStack React Query | 5.x | API caching, polling, background refetch |
| Routing | React Router | 6.x | Client-side routing |
| Date Handling | date-fns | 3.x | IST timezone, date math |
| Astronomy Math | astronomia | latest | Moon phase, planetary positions locally |
| Particle Effects | tsParticles | latest | Holi burst, Diwali diyas, comet trails |
| HTTP Client | axios | latest | API requests with interceptors |
| Environment | Vite env (.env) | — | API keys, feature flags |
| Linting | ESLint + Prettier | — | Code quality |
| Testing | Vitest + React Testing Library | — | Unit + integration tests |

### 2.2 Folder Structure

```
akash-panchang/
├── public/
│   ├── textures/                    # Planet texture maps (2K resolution)
│   │   ├── sun.jpg
│   │   ├── mercury.jpg
│   │   ├── venus.jpg
│   │   ├── earth_day.jpg
│   │   ├── earth_night.jpg          # City lights for night side
│   │   ├── earth_clouds.jpg
│   │   ├── earth_normal.jpg
│   │   ├── mars.jpg
│   │   ├── jupiter.jpg
│   │   ├── saturn.jpg
│   │   ├── saturn_ring.png          # Ring texture (transparent PNG)
│   │   ├── uranus.jpg
│   │   ├── neptune.jpg
│   │   └── milky_way.jpg            # Equirectangular skybox
│   ├── fonts/
│   └── favicon.ico
│
├── src/
│   ├── main.tsx                     # Entry point
│   ├── App.tsx                      # Root component + router
│   │
│   ├── styles/
│   │   ├── tokens.css               # All CSS variables (colors, spacing, etc.)
│   │   ├── globals.css              # Global resets, body styles
│   │   └── animations.css           # Keyframe animations
│   │
│   ├── store/                       # Zustand stores
│   │   ├── useAppStore.ts           # View mode, loading state
│   │   ├── useSolarSystemStore.ts   # Selected planet, camera position
│   │   ├── useCalendarStore.ts      # Selected date, view (month/tithi/nakshatra)
│   │   └── usePanchangStore.ts      # Live panchang data
│   │
│   ├── hooks/                       # Custom hooks
│   │   ├── useCursor.ts             # Custom cursor trail
│   │   ├── useGeolocation.ts        # Browser geolocation
│   │   ├── usePanchang.ts           # Panchang calculations
│   │   ├── useMoonPhase.ts          # Moon phase math
│   │   ├── useNakshatra.ts          # Nakshatra from moon longitude
│   │   ├── usePlanetPositions.ts    # Real-time planet positions
│   │   ├── useScrollZoom.ts         # Scroll-to-zoom handler
│   │   └── useISTClock.ts           # Live IST clock
│   │
│   ├── services/                    # API integration layer
│   │   ├── api.ts                   # Axios instance + interceptors
│   │   ├── nasa.ts                  # NASA APIs (Horizons, DONKI, APOD)
│   │   ├── iss.ts                   # Open-Notify ISS position
│   │   ├── panchang.ts              # Panchang calculation + Drik API
│   │   ├── festivals.ts             # Festival data service
│   │   ├── spaceWeather.ts          # NOAA/SWPC solar weather
│   │   ├── aladhan.ts               # Islamic calendar API
│   │   └── geocoding.ts             # Location to city name
│   │
│   ├── data/                        # Static data files
│   │   ├── planets.ts               # Planet config (radii, colors, orbits)
│   │   ├── festivals.ts             # Complete festival database (JSON)
│   │   ├── nakshatras.ts            # All 27 Nakshatras with metadata
│   │   ├── tithis.ts                # All 30 Tithis with metadata
│   │   ├── yogas.ts                 # All 27 Yogas
│   │   ├── rahuKaal.ts              # Rahu Kaal times by weekday
│   │   └── hinduMonths.ts           # Hindu month names and seasons
│   │
│   ├── lib/                         # Pure utilities
│   │   ├── panchang/
│   │   │   ├── tithi.ts             # Tithi calculation from sun/moon longitude
│   │   │   ├── nakshatra.ts         # Nakshatra from moon longitude
│   │   │   ├── yoga.ts              # Yoga calculation
│   │   │   ├── karana.ts            # Karana calculation
│   │   │   └── muhurta.ts           # Abhijit Muhurta and Rahu Kaal
│   │   ├── astronomy/
│   │   │   ├── moonPhase.ts         # Moon phase percentage + emoji
│   │   │   ├── planetPositions.ts   # Simplified orbital mechanics
│   │   │   ├── eclipse.ts           # Eclipse detection
│   │   │   └── skyTonight.ts        # Visible planets from lat/lng
│   │   ├── three/
│   │   │   ├── shaders/
│   │   │   │   ├── sunShader.glsl   # Plasma surface shader
│   │   │   │   ├── atmosphereShader.glsl # Earth atmosphere scattering
│   │   │   │   └── coronaShader.glsl # Sun corona glow
│   │   │   └── helpers.ts           # Camera tween helpers
│   │   └── utils.ts                 # General utilities
│   │
│   ├── types/                       # TypeScript type definitions
│   │   ├── planet.ts
│   │   ├── panchang.ts
│   │   ├── festival.ts
│   │   ├── nakshatra.ts
│   │   ├── api.ts
│   │   └── store.ts
│   │
│   ├── components/
│   │   │
│   │   ├── ui/                      # Base UI components (shadcn extended)
│   │   │   ├── GlassPanel.tsx
│   │   │   ├── GlassPanelGold.tsx
│   │   │   ├── FestivalTag.tsx
│   │   │   ├── PanchangChip.tsx
│   │   │   ├── MoonPhaseIcon.tsx
│   │   │   ├── LiveDot.tsx          # Pulsing live indicator
│   │   │   ├── CountdownTimer.tsx
│   │   │   └── Tooltip.tsx
│   │   │
│   │   ├── cursor/
│   │   │   └── CosmicCursor.tsx     # Custom cursor with trail
│   │   │
│   │   ├── hud/                     # HUD overlay components
│   │   │   ├── HUDRoot.tsx          # Positions all HUD panels
│   │   │   ├── AppLogo.tsx          # Top-left logo + name + clock
│   │   │   ├── TodayPanchang.tsx    # Top-right live Panchang card
│   │   │   ├── SolarActivity.tsx    # Bottom-left solar weather
│   │   │   ├── NavPills.tsx         # Top-center navigation
│   │   │   ├── PlanetLabel.tsx      # Bottom-center hover label
│   │   │   └── LiveFeedDrawer.tsx   # Right-side live narration drawer
│   │   │
│   │   ├── solar-system/            # 3D scene components (R3F)
│   │   │   ├── SolarSystemScene.tsx # Root R3F Canvas
│   │   │   ├── Sun.tsx              # Sun with plasma shader + corona
│   │   │   ├── Planet.tsx           # Generic planet (accepts config)
│   │   │   ├── Earth.tsx            # Earth with day/night + clouds
│   │   │   ├── Saturn.tsx           # Saturn with rings
│   │   │   ├── OrbitRing.tsx        # Faint elliptical orbit line
│   │   │   ├── AsteroidBelt.tsx     # Particle field between Mars-Jupiter
│   │   │   ├── ISSTracker.tsx       # ISS dot orbiting Earth
│   │   │   ├── StarField.tsx        # 10,000+ procedural stars
│   │   │   ├── ShootingStar.tsx     # Random streaks every ~20s
│   │   │   ├── MilkyWayBox.tsx      # Equirectangular skybox
│   │   │   ├── SolarFlare.tsx       # Arc particle effect on Sun
│   │   │   ├── SolarWind.tsx        # Particle streams from Sun
│   │   │   ├── AuroraEffect.tsx     # Earth pole glow (Kp-driven)
│   │   │   ├── PlanetCard.tsx       # Info card on planet click (2D overlay)
│   │   │   ├── SceneCamera.tsx      # Camera controller + GSAP tweens
│   │   │   └── PostProcessing.tsx   # Bloom, god rays, depth of field
│   │   │
│   │   ├── calendar/                # Calendar view components
│   │   │   ├── CalendarRoot.tsx     # Calendar view container
│   │   │   ├── MoonStrip.tsx        # Horizontal moon phase strip
│   │   │   ├── HexGrid.tsx          # Hexagonal calendar grid
│   │   │   ├── HexCell.tsx          # Individual hex day cell
│   │   │   ├── FestivalGlow.tsx     # Festival color glow + particles
│   │   │   ├── DayDetailPanel.tsx   # Slide-up day detail sheet
│   │   │   ├── PanchangDetails.tsx  # Full Panchang breakdown
│   │   │   ├── SkyTonightMini.tsx   # Mini sky view in day panel
│   │   │   └── MonthNavigator.tsx   # Month/year navigation
│   │   │
│   │   ├── nakshatra/
│   │   │   ├── NakshatraWheel.tsx   # 3D tilted 27-segment mandala
│   │   │   ├── NakshatraSegment.tsx # Individual clickable segment
│   │   │   ├── MoonOrbit.tsx        # Animated moon on the wheel
│   │   │   └── NakshatraCard.tsx    # Detail card on segment click
│   │   │
│   │   ├── festivals/
│   │   │   ├── FestivalTimeline.tsx # Horizontal scrollable timeline
│   │   │   ├── FestivalCard.tsx     # Individual festival card
│   │   │   ├── FestivalFilter.tsx   # Category filter pills
│   │   │   └── FestivalParticles.tsx# tsParticles per festival type
│   │   │
│   │   └── sky-tonight/
│   │       ├── SkyTonightView.tsx   # Full sky map view
│   │       ├── StarMap.tsx          # Circular star map
│   │       ├── PlanetDot.tsx        # Colored planet on star map
│   │       └── RiseSetTable.tsx     # Planet rise/set table
│   │
│   └── pages/
│       ├── LandingPage.tsx          # Solar system + HUD (entry view)
│       ├── CalendarPage.tsx         # Calendar view
│       ├── NakshatraPage.tsx        # Nakshatra wheel view
│       ├── FestivalsPage.tsx        # Festival timeline
│       └── SkyTonightPage.tsx       # Sky tonight view
│
├── .env.example                     # All required env vars
├── .env.local                       # Local secrets (gitignored)
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 3. State Management (Zustand)

### 3.1 App Store
```typescript
// src/store/useAppStore.ts
interface AppState {
  viewMode: 'solar-system' | 'calendar' | 'nakshatra' | 'festivals' | 'sky-tonight';
  isTransitioning: boolean;
  liveFeedOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  setTransitioning: (val: boolean) => void;
  toggleLiveFeed: () => void;
}
```

### 3.2 Solar System Store
```typescript
// src/store/useSolarSystemStore.ts
interface SolarSystemState {
  selectedPlanet: PlanetName | null;
  hoveredPlanet: PlanetName | null;
  cameraTarget: Vector3;
  cameraPosition: Vector3;
  isFlying: boolean; // true during GSAP camera tween
  setSelectedPlanet: (planet: PlanetName | null) => void;
  setHoveredPlanet: (planet: PlanetName | null) => void;
  triggerFlyTo: (planet: PlanetName) => void;
}
```

### 3.3 Calendar Store
```typescript
// src/store/useCalendarStore.ts
interface CalendarState {
  selectedDate: Date;
  viewMonth: number;
  viewYear: number;
  calendarView: 'month' | 'tithi' | 'nakshatra' | 'year';
  dayDetailOpen: boolean;
  setSelectedDate: (date: Date) => void;
  setCalendarView: (view: CalendarView) => void;
  openDayDetail: (date: Date) => void;
  closeDayDetail: () => void;
  goToPrevMonth: () => void;
  goToNextMonth: () => void;
}
```

---

## 4. API Integration Layer

### 4.1 Environment Variables

```bash
# .env.example

# NASA APIs (free, register at api.nasa.gov)
VITE_NASA_API_KEY=your_nasa_api_key

# No key required for these:
# - Open-Notify ISS API
# - NOAA SWPC Space Weather
# - Aladhan Islamic Calendar API

# Optional: Drik Panchang API (if using external instead of local calc)
VITE_DRIK_API_KEY=your_drik_api_key

# App config
VITE_APP_NAME=Akash Panchang
VITE_DEFAULT_LAT=12.9716    # Bengaluru default
VITE_DEFAULT_LNG=77.5946
```

### 4.2 API Services

**All APIs used are FREE with no payment required.**

```typescript
// src/services/nasa.ts

// NASA Horizons — Planetary ephemeris (real positions)
// Endpoint: https://ssd.jpl.nasa.gov/api/horizons.api
// Free, no key required for basic queries
export async function getPlanetPosition(planet: string, date: Date) { ... }

// NASA DONKI — Solar events (flares, CMEs, geomagnetic storms)
// Endpoint: https://api.nasa.gov/DONKI/
// Free with NASA API key
export async function getSolarFlares(startDate: string, endDate: string) { ... }
export async function getCMEList() { ... }
export async function getGeomagneticStorms() { ... }

// NASA APOD — Astronomy Picture of the Day
// Endpoint: https://api.nasa.gov/planetary/apod
export async function getAPOD() { ... }

// NeoWs — Near Earth Objects (asteroids this week)
// Endpoint: https://api.nasa.gov/neo/rest/v1/feed
export async function getNearEarthObjects() { ... }
```

```typescript
// src/services/iss.ts

// Open-Notify — ISS real-time position
// Endpoint: http://api.open-notify.org/iss-now.json
// Free, no key required
export async function getISSPosition(): Promise<{ lat: number; lng: number }> { ... }

// ISS crew
// Endpoint: http://api.open-notify.org/astros.json
export async function getISSCrew(): Promise<AstronautList> { ... }
```

```typescript
// src/services/spaceWeather.ts

// NOAA SWPC — Solar wind speed, Kp index
// Endpoint: https://services.swpc.noaa.gov/products/solar-wind/plasma-7-day.json
// Free, no key required
export async function getSolarWind(): Promise<SolarWindData> { ... }

// Endpoint: https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json
export async function getKpIndex(): Promise<KpData[]> { ... }
```

```typescript
// src/services/aladhan.ts

// Aladhan — Islamic Calendar
// Endpoint: https://api.aladhan.com/v1/
// Free, no key required
export async function getIslamicDate(date: Date): Promise<IslamicDate> { ... }
export async function getIslamicCalendar(year: number, month: number): Promise<IslamicMonthData> { ... }
```

### 4.3 React Query Setup

```typescript
// src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,       // 5 min default
      gcTime: 30 * 60 * 1000,          // 30 min cache
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});
```

**Polling intervals per data type:**

| Data | Hook | Refetch Interval |
|---|---|---|
| ISS Position | `useISSPosition` | 5 seconds |
| Solar Wind / Kp | `useSolarWeather` | 5 minutes |
| Solar Flares | `useSolarFlares` | 15 minutes |
| Planet Positions | `usePlanetPositions` | 1 hour |
| Panchang for today | `useTodayPanchang` | On mount only |
| Festivals for month | `useMonthFestivals` | On mount only |
| APOD | `useAPOD` | Once per day |
| ISS Crew | `useISSCrew` | 1 hour |

---

## 5. Panchang Calculation Engine

All Panchang calculations run **client-side** using pure astronomy math. No paid API required for core functionality.

```typescript
// src/lib/panchang/tithi.ts

/**
 * Tithi = Moon's ecliptic longitude - Sun's ecliptic longitude
 * Each 12° of elongation = 1 Tithi
 * 0–360° / 12° = 30 Tithis (15 Shukla + 15 Krishna)
 */
export function calculateTithi(sunLongitude: number, moonLongitude: number): TithiResult {
  const elongation = ((moonLongitude - sunLongitude) + 360) % 360;
  const tithiIndex = Math.floor(elongation / 12); // 0–29
  const paksha = tithiIndex < 15 ? 'Shukla' : 'Krishna';
  const tithiNumber = tithiIndex < 15 ? tithiIndex + 1 : tithiIndex - 14;
  return { tithiIndex, tithiNumber, paksha, elongation };
}

// src/lib/panchang/nakshatra.ts
/**
 * Nakshatra = Moon's ecliptic longitude / 13.333°
 * 360° / 27 Nakshatras = 13.333° per Nakshatra
 */
export function calculateNakshatra(moonLongitude: number): NakshatraResult {
  const nakshatraIndex = Math.floor(moonLongitude / (360 / 27)); // 0–26
  const degreeInNakshatra = moonLongitude % (360 / 27);
  return { nakshatraIndex, degreeInNakshatra };
}

// src/lib/panchang/yoga.ts
/**
 * Yoga = (Sun longitude + Moon longitude) / 13.333°
 */
export function calculateYoga(sunLongitude: number, moonLongitude: number): YogaResult {
  const sum = (sunLongitude + moonLongitude) % 360;
  const yogaIndex = Math.floor(sum / (360 / 27)); // 0–26
  return { yogaIndex };
}
```

Use the `astronomia` npm library for precise sun/moon longitude calculations based on the current date and time.

---

## 6. 3D Scene — Detailed Specifications

### 6.1 Scene Setup

```typescript
// src/components/solar-system/SolarSystemScene.tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, GodRays } from '@react-three/postprocessing';

// Canvas config:
// - camera: { position: [0, 40, 120], fov: 45 }
// - shadows: true
// - gl: { antialias: true, toneMapping: ACESFilmicToneMapping }
// - dpr: [1, 2] — adaptive device pixel ratio
```

### 6.2 Planet Configuration Data

```typescript
// src/data/planets.ts
export const PLANETS: PlanetConfig[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    nameHindi: 'बुध',
    radiusScene: 0.6,          // Scene units (not km)
    distanceFromSun: 18,       // Scene units
    orbitalPeriod: 88,         // Earth days
    rotationPeriod: 58.6,      // Earth days
    axialTilt: 0.034,          // Radians
    texture: '/textures/mercury.jpg',
    atmosphereColor: null,
    atmosphereOpacity: 0,
    glowColor: '#aaa8a0',
    hinduGod: 'Budha (Mercury deity)',
    significance: 'Governs intelligence, communication, and commerce in Vedic astrology.',
    moons: 0,
    distanceFromSunAU: 0.39,
  },
  // ... Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune
];
```

### 6.3 Sun Shader

```glsl
// src/lib/three/shaders/sunShader.glsl (vertex)
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment — animated plasma surface
uniform float uTime;
uniform sampler2D uTexture;
void main() {
  vec2 uv = vUv;
  float noise = sin(uv.x * 20.0 + uTime * 0.5) * cos(uv.y * 15.0 + uTime * 0.3);
  vec3 baseColor = vec3(1.0, 0.6, 0.1);
  vec3 hotColor  = vec3(1.0, 0.9, 0.5);
  vec3 finalColor = mix(baseColor, hotColor, noise * 0.5 + 0.5);
  gl_FragColor = vec4(finalColor, 1.0);
}
```

### 6.4 Earth — Day/Night Shader

Earth renders with three texture layers:
1. Day texture (`earth_day.jpg`) on the sun-facing side
2. Night texture (`earth_night.jpg`) with city lights on the dark side
3. Cloud layer (`earth_clouds.jpg`) as a slightly offset transparent sphere
4. Atmosphere sphere — larger than Earth, uses atmosphere scattering shader for the blue limb glow

The terminator line (day/night boundary) is computed from the Sun's position vector.

### 6.5 Camera Flight System

```typescript
// src/lib/three/helpers.ts
import { gsap } from 'gsap';

export function flyToPlanet(
  camera: THREE.Camera,
  controls: OrbitControlsType,
  targetPosition: THREE.Vector3,
  duration = 2.5
) {
  const offset = targetPosition.clone().multiplyScalar(1.3); // Stay slightly back
  gsap.to(camera.position, {
    x: offset.x, y: offset.y + 5, z: offset.z + 15,
    duration,
    ease: 'power3.inOut',
    onUpdate: () => controls.target.lerp(targetPosition, 0.05),
  });
}

export function flyToEarth(camera, controls, onComplete) {
  // Multi-step tween: zoom out → align → zoom into atmosphere
  const tl = gsap.timeline({ onComplete });
  tl.to(camera.position, { x: 0, y: 8, z: 30, duration: 1.5, ease: 'power2.in' })
    .to(camera.position, { x: 0, y: 2, z: 12, duration: 1.2, ease: 'power3.inOut' })
    .to(camera.position, { x: 0, y: 0, z: 4, duration: 0.8, ease: 'power4.in' });
}
```

### 6.6 Post-Processing

```typescript
// src/components/solar-system/PostProcessing.tsx
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

// Bloom: luminanceThreshold: 0.3, intensity: 1.4, radius: 0.8
// Applied to Sun, Purnima moon, planet atmospheres
// Vignette: darkness: 0.6, offset: 0.3 — darkens edges for cinematic feel
```

---

## 7. Calendar View — Detailed Specifications

### 7.1 Hex Grid Mathematics

The hexagonal grid uses flat-top hexagons. Each hex cell at column `q`, row `r`:
```
x = hexSize * (3/2 * q)
y = hexSize * (sqrt(3)/2 * q + sqrt(3) * r)
```

Cell size: 52px on desktop, 38px on tablet, 30px on mobile. Gap: 4px.

### 7.2 Festival Glow System

Each `HexCell` reads the festival type and applies:
1. CSS `box-shadow` with the festival color at 60% opacity (outer glow)
2. A subtle inner border using the festival color at 30% opacity
3. A CSS `@keyframes breathe` animation (scale 1 → 1.02 → 1, 3s infinite) on festival cells
4. On hover: trigger `FestivalParticles` component with tsParticles preset for that festival type

```typescript
// Festival type → visual config mapping
export const FESTIVAL_VISUAL_CONFIG: Record<FestivalType, FestivalVisualConfig> = {
  diwali: {
    glowColor: '#e8a040',
    glowIntensity: 0.7,
    particlePreset: 'diyas',          // Floating upward flame dots
    hoverAnimation: 'float-up',
  },
  holi: {
    glowColor: '#c060f0',
    glowIntensity: 0.8,
    particlePreset: 'color-burst',    // Radial explosion of multi-color dots
    hoverAnimation: 'burst',
  },
  navratri: {
    glowColor: '#c83030',
    glowIntensity: 0.65,
    particlePreset: 'garba-ring',     // Rotating ring of dots
    hoverAnimation: 'spin',
  },
  eid: {
    glowColor: '#1a9e88',
    glowIntensity: 0.6,
    particlePreset: 'crescent-shimmer',
    hoverAnimation: 'shimmer',
  },
  purnima: {
    glowColor: '#a8c0d8',
    glowIntensity: 0.9,
    particlePreset: 'moon-radiance',  // Silver particles radiating outward
    hoverAnimation: 'radiate',
  },
  eclipse: {
    glowColor: '#c82020',
    glowIntensity: 1.0,
    particlePreset: 'eclipse-ring',   // Red ring expanding outward
    hoverAnimation: 'ring-pulse',
  },
  // ... all other types
};
```

### 7.3 Day Detail Panel

Slides up from the bottom using Framer Motion:
```typescript
<motion.div
  initial={{ y: '100%', opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  exit={{ y: '100%', opacity: 0 }}
  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
>
```

Panel height: 70vh on desktop, 90vh on mobile. Behind it: the calendar blurs with `backdrop-filter: blur(8px)`.

Content sections in order:
1. **Header** — date in Cinzel large, Hindu date in Devanagari
2. **Moon** — large illustrated moon (SVG, correctly phased) with silver glow
3. **Panchang Grid** — 2×3 chip grid: Tithi, Nakshatra, Yoga, Karana, Vara, Paksha
4. **Time Windows** — Rahu Kaal (red bar + countdown), Abhijit Muhurta (gold bar)
5. **Festivals** — colored cards for each festival on this day
6. **Sky Tonight Mini** — compact planet visibility list for user's location

---

## 8. Nakshatra Wheel — Detailed Specifications

The wheel is rendered as an SVG (not Three.js) tilted in 3D perspective using CSS `transform: perspective(900px) rotateX(32deg)`. This gives the plate-in-space feel without the overhead of a full 3D scene.

The wheel is 600px diameter. 27 segments, each spanning 13.33°. Segments use a radial gradient from `#0a0818` (inner) to `#1a1535` (outer).

A `requestAnimationFrame` loop moves a Moon SVG icon around the wheel's circumference, one full revolution every 27 simulated days in real time.

The currently active Nakshatra segment pulses with a silver shimmer animation.

---

## 9. Festival Timeline — Detailed Specifications

A horizontally scrollable row. Each month is a section. The timeline axis is a 1px horizontal gold line running through all cards.

Today is marked with a 10px pulsing gold dot on the line.

Festival cards are absolutely positioned above or below the line based on alternating placement (prevents overlap). Card width scales with festival importance: major festivals (Diwali, Holi, Eid, Christmas) are 180px wide, standard festivals 120px, minor observances 80px.

The timeline auto-scrolls to today on mount with smooth behavior.

Filter buttons at the top use Zustand to filter `FESTIVAL_TYPE`:
```typescript
type FestivalCategory = 'hindu' | 'islamic' | 'christian' | 'sikh' | 'national' | 'astronomical';
```

---

## 10. Complete Festival Database

Store in `src/data/festivals.ts` as a typed array. Each entry:

```typescript
interface Festival {
  id: string;
  name: string;               // English name
  nameHindi: string;          // Devanagari
  type: FestivalType;
  category: FestivalCategory;
  // Date can be fixed (Jan 26) or computed (based on Tithi/moon)
  dateMode: 'fixed' | 'tithi-based' | 'islamic' | 'easter';
  fixedMonth?: number;        // 1–12, if dateMode === 'fixed'
  fixedDay?: number;
  tithiMonth?: string;        // Hindu month name if tithi-based
  tithiNumber?: number;
  paksha?: 'Shukla' | 'Krishna';
  description: string;        // One-line significance
  significance: string;       // 2–3 lines for detail panel
  duration?: number;          // Multi-day festivals (Navratri = 9)
}
```

**Complete festival list (must include all of these):**

*Hindu:*
Makar Sankranti, Pongal, Vasant Panchami, Maha Shivaratri, Holi (+ Holika Dahan), Ugadi, Gudi Padwa, Baisakhi, Ram Navami, Hanuman Jayanti, Akshaya Tritiya, Rath Yatra, Guru Purnima, Nag Panchami, Raksha Bandhan, Krishna Janmashtami, Ganesh Chaturthi (+ 10-day series), Onam, Navratri (all 9 nights), Dussehra, Karwa Chauth, Dhanteras, Choti Diwali, Diwali, Govardhan Puja, Bhai Dooj, Chhath Puja, Tulsi Vivah, Dev Uthani Ekadashi, Kartik Purnima

*Panchang recurring (auto-computed):*
All 24 Ekadashis (12 Shukla + 12 Krishna across the year), All 12 Purnimas (with individual names: Chaitra Purnima, Vaisakhi Purnima, etc.), All 12 Amavasyas, All 12 Pradosh Vrats (both Shukla and Krishna), Sankashti Chaturthi (every month), Masik Shivaratri (every month), Saphala Ekadashi, Putrada Ekadashi, etc.

*Islamic:*
Ramadan start, Eid ul-Fitr, Eid al-Adha, Muharram / Islamic New Year, Ashura, Milad-un-Nabi, Shab-e-Barat, Shab-e-Qadr

*Christian:*
Christmas (Dec 25), Good Friday, Easter Sunday, Ash Wednesday, Palm Sunday, Epiphany

*Sikh:*
Guru Nanak Jayanti, Guru Gobind Singh Jayanti, Baisakhi (shared with Hindu), Hola Mohalla, all major Gurpurab dates

*National / Government:*
Republic Day (Jan 26), Independence Day (Aug 15), Gandhi Jayanti (Oct 2), Ambedkar Jayanti (Apr 14), all state-specific gazetted holidays

*Astronomical:*
Vernal Equinox (Mar 20), Summer Solstice (Jun 21), Autumnal Equinox (Sep 22), Winter Solstice (Dec 21), Supermoon dates, Total Lunar Eclipse, Annular Solar Eclipse, Perseid Meteor Shower peak, Leonid Meteor Shower peak, Geminid Meteor Shower peak, Venus-Jupiter conjunction dates

---

## 11. "What's Happening Now" — Live Feed

Data sources + narration templates:

```typescript
// src/components/hud/LiveFeedDrawer.tsx

// Each feed item is generated from live API data:
const generateFeedItems = (data: LiveData): FeedItem[] => [
  {
    icon: '🌕',
    text: `Tonight is ${data.panchang.tithiName}. The Moon is in ${data.panchang.nakshatra} Nakshatra, ${data.moonDistance.toLocaleString()} km from Earth.`,
    type: 'panchang',
  },
  data.solarFlare && {
    icon: '☀️',
    text: `A ${data.solarFlare.classType}-class solar flare erupted ${data.solarFlare.hoursAgo} hours ago. Earth's magnetosphere is ${data.kp > 4 ? 'significantly' : 'mildly'} elevated.`,
    type: 'space-weather',
  },
  // ... ISS, visible planets, upcoming festivals, meteor showers
];
```

Items fade in sequentially with 400ms stagger using Framer Motion `staggerChildren`.

---

## 12. Performance & Scalability Architecture

### 12.1 Code Splitting

```typescript
// Lazy load all page-level components
const CalendarPage    = lazy(() => import('./pages/CalendarPage'));
const NakshatraPage   = lazy(() => import('./pages/NakshatraPage'));
const FestivalsPage   = lazy(() => import('./pages/FestivalsPage'));
const SkyTonightPage  = lazy(() => import('./pages/SkyTonightPage'));

// Wrap with Suspense + cosmic loading screen
<Suspense fallback={<CosmicLoader />}>
  <Routes>...</Routes>
</Suspense>
```

### 12.2 Three.js Performance

- Use `InstancedMesh` for asteroid belt (1 draw call for thousands of particles)
- Use `LOD` (Level of Detail) for planets — high-res texture when close, low-res when far
- Dispose textures and geometries on unmount
- Use `useFrame` hook only where animation is required, not globally
- Set `frameloop="demand"` on Canvas when 3D scene is not the active view
- Planet textures lazy-loaded via React Suspense with `useLoader`

### 12.3 API Caching Strategy

```typescript
// React Query cache config per endpoint:

// ISS (updates every 5s — aggressive polling)
useQuery({ queryKey: ['iss'], queryFn: getISSPosition, refetchInterval: 5000 })

// Solar weather (updates hourly from NOAA)
useQuery({ queryKey: ['solar-weather'], refetchInterval: 5 * 60 * 1000, staleTime: 4 * 60 * 1000 })

// Festivals (static for the month — cache aggressively)
useQuery({ queryKey: ['festivals', year, month], staleTime: Infinity, gcTime: Infinity })

// Panchang (calculated client-side — no API, just compute)
// Use useMemo with date as dependency, no network call needed
```

### 12.4 Responsive Breakpoints

```typescript
// tailwind.config.ts
screens: {
  'sm': '480px',   // Mobile
  'md': '768px',   // Tablet
  'lg': '1024px',  // Desktop
  'xl': '1280px',  // Wide desktop
  '2xl': '1536px', // Ultra-wide
}
```

**Mobile adaptations:**
- 3D scene: simplified OrbitControls (touch-friendly), reduced star count (3000 vs 10000), no asteroid belt particles
- Calendar: hex cells reduced to 30px, single-column day detail panel
- HUD: all panels collapse to a single bottom drawer
- Nakshatra wheel: full-screen, no 3D tilt (flat SVG)
- Navigation: hamburger menu replacing pill tabs

### 12.5 Error Boundaries

Wrap all API-dependent components and the Three.js canvas in error boundaries:
```typescript
// If NASA API fails → show cached data or graceful fallback message
// If Three.js fails to init → show 2D star SVG background + full calendar
// If geolocation denied → use IP-based location fallback via ipapi.co (free)
```

### 12.6 Production Build Optimizations

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core':    ['three'],
          'r3f':           ['@react-three/fiber', '@react-three/drei'],
          'postprocessing':['@react-three/postprocessing', 'postprocessing'],
          'gsap':          ['gsap'],
          'motion':        ['framer-motion'],
          'query':         ['@tanstack/react-query'],
          'astronomy':     ['astronomia'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  plugins: [react()],
});
```

---

## 13. Animation Reference

All animations must be implemented. This is not optional — animations are core to the product.

### CSS Keyframes (in `src/styles/animations.css`):

```css
@keyframes breathe {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%       { transform: scale(1.02); opacity: 0.85; }
}

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 8px var(--glow-color); }
  50%       { box-shadow: 0 0 24px var(--glow-color), 0 0 48px var(--glow-color); }
}

@keyframes orbit {
  from { transform: rotate(0deg) translateX(var(--orbit-radius)) rotate(0deg); }
  to   { transform: rotate(360deg) translateX(var(--orbit-radius)) rotate(-360deg); }
}

@keyframes shooting-star {
  0%   { transform: translateX(0) translateY(0); opacity: 1; }
  100% { transform: translateX(-300px) translateY(200px); opacity: 0; }
}

@keyframes twinkle {
  0%, 100% { opacity: var(--star-lo, 0.2); }
  50%       { opacity: var(--star-hi, 0.9); }
}

@keyframes aurora-wave {
  0%   { transform: scaleX(1) translateY(0); opacity: 0.4; }
  50%  { transform: scaleX(1.1) translateY(-4px); opacity: 0.7; }
  100% { transform: scaleX(1) translateY(0); opacity: 0.4; }
}

@keyframes float-up {
  0%   { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(-40px); opacity: 0; }
}

@keyframes ring-expand {
  0%   { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(2.5); opacity: 0; }
}
```

### Framer Motion Variants:

```typescript
// Panel appear
export const panelVariants = {
  hidden: { scale: 0.96, opacity: 0, y: 8 },
  visible: { scale: 1, opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 26 } },
  exit: { scale: 0.96, opacity: 0, y: 8,
    transition: { duration: 0.18 } },
};

// Stagger children (live feed)
export const staggerContainer = {
  visible: { transition: { staggerChildren: 0.12 } },
};

export const fadeSlideUp = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// Day detail sheet
export const sheetVariants = {
  hidden:  { y: '100%' },
  visible: { y: 0, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit:    { y: '100%', transition: { duration: 0.22 } },
};
```

---

## 14. Accessibility & Quality Standards

- All interactive elements have `aria-label` in both English and Hindi
- `prefers-reduced-motion` media query disables all non-essential animations
- `prefers-color-scheme` is ignored — this app is dark-mode only by design (space)
- Focus rings styled with gold outline (`outline: 2px solid var(--color-gold)`)
- All text meets WCAG AA contrast on dark backgrounds
- Loading states: `CosmicLoader` component (rotating orbit ring + app name) shown during Suspense
- Error states: graceful glassmorphism error cards, never blank white screens
- All API calls have timeout of 10s with fallback to cached/local data

---

## 15. TypeScript Conventions

```typescript
// All planet, festival, panchang types in src/types/
// No `any` types — use `unknown` and type guards
// All API responses typed with Zod schemas for runtime validation
// All Zustand stores use TypeScript interfaces
// All R3F components typed with proper Three.js and R3F types
// Custom hooks always return typed objects, never bare arrays
```

---

## 16. Implementation Order (Suggested Sprint Plan)

**Sprint 1 — Foundation**
- Vite + React + TypeScript + Tailwind + shadcn setup
- CSS design tokens, typography, glassmorphism base
- Zustand stores setup
- React Query client + API service files
- Custom cursor

**Sprint 2 — 3D Solar System**
- Three.js canvas + OrbitControls
- Sun with shader
- All 8 planets with textures, rotation, orbit
- Asteroid belt
- Star field + Milky Way skybox
- Post-processing (bloom, vignette)
- Shooting stars

**Sprint 3 — HUD & Planet Interaction**
- HUD overlay system
- App logo + IST clock
- Today's Panchang card (top-right)
- Solar activity readout
- Navigation pills
- Planet hover labels
- Planet click → camera fly-to
- Planet detail card (slide-in)
- ISS tracker

**Sprint 4 — Panchang Engine + Calendar**
- Panchang calculation library (Tithi, Nakshatra, Yoga, Karana)
- Festival database (complete)
- Moon phase strip
- Hex grid calendar
- Festival glow system
- Day detail panel

**Sprint 5 — Additional Views**
- Nakshatra wheel
- Festival timeline
- Sky Tonight view
- Live feed drawer
- Earth zoom transition

**Sprint 6 — Polish & Production**
- tsParticles festival effects
- Solar weather integration (Kp-driven aurora)
- Performance audit (bundle size, FPS)
- Responsive/mobile pass
- Error boundaries
- Accessibility pass
- Deployment config (Vercel)

---

## 17. Deployment

**Platform:** Vercel (recommended) — free tier sufficient for initial launch

```bash
# vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/textures/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

Environment variables set in Vercel dashboard matching `.env.example`.

Planet textures (public folder) served via Vercel CDN with aggressive cache headers — they never change.

API calls to NASA/NOAA/Aladhan made client-side — no backend server required. For production at scale, add a lightweight Edge Function proxy to protect the NASA API key.

---

## 18. The North Star

When in doubt about any design or implementation decision, return to this:

> **The user should feel like an ancient astronomer who somehow has access to real-time space data.** They are standing on the roof of an 18th-century Indian observatory (Jantar Mantar) but looking at a live WebGL rendering of the solar system. The warm glow of saffron lamp oil, the cold glitter of a billion stars, Sanskrit mathematics running silently in the background — all of it alive, all of it now.

Every component, every animation, every color choice must serve that feeling.

---

*End of specification. Total scope: ~15,000 lines of production TypeScript/React/GLSL. Build with intention.*
