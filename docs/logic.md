# Data & Logic — Where everything comes from

This document maps **every piece of data the app shows to its source**: which
service fetches/computes it, which hook exposes it, and which page consumes it.
For the component/folder layout, see [architecture.md](./architecture.md).

---

## 1. The golden rule

Every external data source is wrapped by a **service** (`src/services/*`),
surfaced through a **react-query hook** (`src/hooks/*`), and consumed by a page
or component. Services catch their own errors and return safe fallbacks, so a
failed request degrades the UI quietly instead of crashing it.

```
external API / local math  →  service (axios/compute)  →  react-query hook  →  component
```

---

## 2. Location — the input that drives most data

Location resolution lives in `useGeolocation.ts` (`useGeolocationInit`, called
once in `App`) and `useLocationStore.ts`.

**Resolution order on app open:**
1. **Browser Geolocation API** (`navigator.geolocation`) → asks permission.
   On success → status `gps`, then reverse-geocodes the city.
2. If denied/unsupported → **IP estimate** (`ipapi.co/json/`) → status `ip`.
3. If both fail → **last-resort default = Mumbai** (`lib/defaults.ts`, overridable
   by `VITE_DEFAULT_*` env vars). There is no hard-coded "real" default city.

**Reverse geocoding** (coords → city): `services/geocoding.ts → getCityFromCoords`
uses **BigDataCloud** (`api.bigdatacloud.net/.../reverse-geocode-client`, free,
no key), falling back to **Open-Meteo reverse**.

**City search** (the picker): `searchCities` → **Open-Meteo geocoding**
(`geocoding-api.open-meteo.com`, free, no key) → returns name, lat/lon, country,
timezone. Exposed via `useCitySearch` (debounced).

**Persistence:** a manually-picked city is saved to `localStorage` and hydrated
as status `manual`, so auto-detection won't override the user's choice.
"Use my current location" clears it and re-detects.

The chosen `{lat, lon, tzone}` lives in `useLocationStore` and is fed into the
panchang and weather calls — its presence in react-query keys means **changing
location automatically refetches everything**.

---

## 3. Panchang & calendar — computed locally (no API)

The core almanac is **computed on-device**, not fetched.

- **Service:** `services/astrologyService.ts` using **`@ishubhamx/panchangam-js`**
  (with `astronomia` for ephemeris). `getComprehensivePanchang(date, location)`
  builds an `Observer(lat, lon)` and returns tithi, nakshatra, yoga, karana,
  vara, masa, ritu, ayana, samvat, sun/moon times, muhurtas (Abhijit, Brahma…),
  inauspicious windows (Rahu/Yamaganda/Gulika Kalam, Varjyam), Choghadiya,
  Disha Shoola, Panchak, planetary positions, special yogas, and festivals.
  The `provider` field reports **"High-Precision Local Engine"**.
- **Hooks:** `useAstrology.ts` → `usePanchang(date)`, `useMonthlyCalendar(month, year)`,
  `useUpcomingFestivals`, `useKundli`, `useMatch`. All key off `lat/lon/date`.
- **Consumers:** `PanchangPage`, `CalendarPage` (+ `StandardGrid`/`StandardCell`),
  `DayDetailPanel`, `NakshatraPage`, `TodayPanchang`, `TodayEvents`.

> **Note on time:** the engine currently computes with the **browser's** UTC
> offset, so sun/moon times anchor to the device clock. The selected city's
> `tzone` is stored and used for labels/weather but not yet for the panchang math.

**Static reference tables** (`src/data/`) supply names/metadata that don't need
computing: `planets.ts`, `nakshatras.ts`, `tithis.ts`, `yogas.ts`,
`hinduMonths.ts`, and `civicHolidays.ts` (national/public holidays).

> **Optional providers** (`services/providers/*`: AstrologyAPI, FreeAstrologyAPI,
> Panchang.click) exist as scaffolding for swapping in a hosted panchang source.
> They are **not wired into the app today** — the local engine is the only source.

---

## 4. Moon phase

- **Calendar/day & timeline glyph:** derived from the panchang **tithi** via
  `lib/moonPhase.ts → tithiToMoon()` (Amavasya = new, Purnima = full; Shukla
  waxes, Krishna wanes) and rendered by `components/ui/MoonPhase.tsx` (accurate
  SVG terminator).
- **`useMoonPhase.ts`:** a standalone synodic-month calculation (illumination %,
  phase name) from the date — used where tithi isn't available.

---

## 5. Sky Today page data

`pages/SkyTonightPage.tsx` combines several sources:

| Block | Source | Hook |
|---|---|---|
| Visible planets + alt/az, rise/set, magnitude | computed from panchang/ephemeris in `services/skyTonight.ts` (`PLANET_CONSTANTS`, `computePlanetVisibility`) | `useSkyTonight` |
| Sun & Moon timeline | panchang sun/moon times + tithi (for the moon glyph) | `usePanchang` |
| Today's events (festivals, muhurtas, solar weather) | panchang + space weather + NASA | `TodayEvents` (uses several hooks) |
| Local weather (current + 7-day) | **Open-Meteo forecast** (free, no key) | `useWeather` |
| NASA Astronomy Picture of the Day | **NASA APOD** | `useAPOD` |

---

## 6. Live astronomy / space-weather feeds (external APIs)

| Data | Source / endpoint | Service | Hook(s) | Key? |
|---|---|---|---|---|
| Astronomy Picture of the Day | `api.nasa.gov /planetary/apod` | `services/nasa.ts` | `useAPOD` | **NASA key** (DEMO_KEY fallback, rate-limited) |
| Solar flares (DONKI/FLR) | `api.nasa.gov /DONKI/FLR` | `nasa.ts` | `useSolarFlares` | NASA key |
| Geomagnetic storms (DONKI/GST) | `api.nasa.gov /DONKI/GST` | `nasa.ts` | `useGeoMagneticStorms` | NASA key |
| Near-Earth objects (NeoWs) | `api.nasa.gov /neo/rest/v1/feed` | `nasa.ts` | `useNEOs` | NASA key |
| Solar wind plasma | `services.swpc.noaa.gov /products/solar-wind/plasma-7-day.json` | `services/spaceWeather.ts` | `useSolarWind` | none |
| Planetary K-index | `services.swpc.noaa.gov /products/noaa-planetary-k-index.json` | `spaceWeather.ts` | `useKpIndex` | none |
| ISS live position / crew | `api.open-notify.org /iss-now.json`, `/astros.json` | `services/iss.ts` | `useISS` | none (HTTP only — blocked on HTTPS hosts) |
| Islamic (Hijri) date & holidays | `api.aladhan.com/v1` | `services/aladhan.ts` | `useIslamic`, `useIslamicHolidays` | none |
| Weather (current + daily) | `api.open-meteo.com/v1/forecast` | `services/weather.ts` | `useWeather` | none |
| City search (geocoding) | `geocoding-api.open-meteo.com/v1/search` | `geocoding.ts` | `useCitySearch` | none |
| Reverse geocode (coords→city) | `api.bigdatacloud.net` → Open-Meteo reverse | `geocoding.ts` | `useReverseGeocode` | none |

`services/api.ts` holds the shared axios instances (NASA / NOAA base URLs).

---

## 7. Festivals page — merged sources

`FestivalsPage` builds its month list by **combining three sources** and
de-duplicating by name+day:

1. **Hindu festivals** — from the local panchang (`useMonthlyCalendar`).
2. **Islamic holidays** — from Aladhan (`useIslamicHolidays`).
3. **National/civic holidays** — from the static `data/civicHolidays.ts`.

---

## 8. Environment variables

Defined/consumed in `lib/defaults.ts` and the service files; documented in
`.env.example`.

| Variable | Used for | Required? |
|---|---|---|
| `VITE_NASA_API_KEY` | APOD, DONKI, NeoWs | Recommended (DEMO_KEY = 30/hr) |
| `VITE_DEFAULT_LAT/LON/TZ/CITY/COUNTRY` | **Last-resort** fallback location (Mumbai) | No |
| `VITE_NOAA_BASE_URL`, `VITE_OPEN_NOTIFY_BASE`, `VITE_ALADHAN_BASE_URL` | Base-URL overrides for keyless APIs | No |
| `VITE_IPAPI_KEY` | IP geocoding (free tier needs none) | No |
| `VITE_FREE_ASTRO_KEY`, `VITE_PANCHANG_CLICK_KEY`, `VITE_ASTRO_API_USER_ID`, `VITE_ASTRO_API_KEY` | Optional hosted panchang providers (scaffolding) | No |
| `VITE_ASTRONOMY_API_*`, `VITE_TIMEZONE_DB_KEY`, `VITE_OPENWEATHER_API_KEY` | Reserved / no longer used (weather is keyless via Open-Meteo) | No |

**The only key worth setting is `VITE_NASA_API_KEY`.** Everything else either
works keyless or has a built-in fallback. The panchang itself needs no network.

---

## 9. Audio (generated, not fetched)

No audio files. `lib/sound.ts` synthesises sound with the **Web Audio API**:
an ambient drone (detuned oscillators → low-pass + slow LFO) and a planet-select
chime. `SoundEffects.tsx` (landing) starts it on the first user gesture (autoplay
policy) and on planet selection; `useSoundStore` persists the mute setting.
