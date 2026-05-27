import { useEffect } from 'react';
import { getLocationFromIP, getCityFromCoords } from '../services/geocoding';
import { useLocationStore } from '../store/useLocationStore';

/** The visitor's own IANA timezone (correct for GPS/IP-detected positions). */
const browserTz = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

/**
 * Initializes the global location store on mount. Strategy:
 * 1. Try the browser's Geolocation API → status 'gps' (then reverse-geocode the
 *    city name and adopt the visitor's real timezone).
 * 2. If denied/unsupported, fall back to IP-based lookup → status 'ip'.
 * 3. If everything fails, an error is surfaced and the store keeps its defaults.
 *
 * Runs only when status === 'default'. A persisted manual choice hydrates the
 * store as 'manual', so this never overrides a user-selected location.
 */
export function useGeolocationInit() {
  const setLocation = useLocationStore(s => s.setLocation);
  const setError = useLocationStore(s => s.setError);
  const status = useLocationStore(s => s.status);

  useEffect(() => {
    if (status !== 'default') return;

    const fallbackToIP = async (reason?: string) => {
      try {
        const ip = await getLocationFromIP();
        if (!Number.isFinite(ip.lat) || ip.lat === 0) throw new Error('IP geocoding returned no coords');
        setLocation({
          coords: { lat: ip.lat, lon: ip.lng, tzone: browserTz() },
          city: ip.city || undefined,
          country: ip.country || undefined,
          status: 'ip',
        });
        if (reason) setError(reason);
      } catch {
        setError('Unable to detect location, using default.');
      }
    };

    if (!('geolocation' in navigator)) {
      fallbackToIP('Geolocation unsupported, using IP location.');
      return;
    }

    useLocationStore.setState({ status: 'detecting' });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        // Set coords immediately so panchang can compute; enrich with a city
        // name from reverse geocoding once it resolves.
        setLocation({
          coords: { lat, lon, tzone: browserTz() },
          status: 'gps',
        });
        try {
          const { city, country } = await getCityFromCoords(lat, lon);
          setLocation({
            coords: { lat, lon, tzone: browserTz() },
            // Always overwrite so the label reflects the detected position even
            // if reverse-geocoding came back empty (never leave it on a default).
            city: city || 'Current location',
            country: country || '',
            status: 'gps',
          });
        } catch {
          setLocation({
            coords: { lat, lon, tzone: browserTz() },
            city: 'Current location',
            country: '',
            status: 'gps',
          });
        }
      },
      () => fallbackToIP('Location access denied — using approximate IP location.'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 },
    );
  }, [status, setLocation, setError]);
}

/**
 * Read-only consumer hook for components that just want the current location.
 */
export function useGeolocation() {
  return useLocationStore();
}
