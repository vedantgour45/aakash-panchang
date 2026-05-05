import { useEffect } from 'react';
import { getLocationFromIP } from '../services/geocoding';
import { useLocationStore } from '../store/useLocationStore';
import { DEFAULT_LOCATION } from '../lib/defaults';

/**
 * Initializes the global location store on mount. Strategy:
 * 1. Try the browser's Geolocation API → status 'gps'.
 * 2. If denied/unsupported, fall back to IP-based lookup → status 'ip'.
 * 3. If everything fails, store stays at the default location.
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
          coords: { lat: ip.lat, lon: ip.lng, tzone: DEFAULT_LOCATION.tzone },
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
      (pos) => {
        setLocation({
          coords: { lat: pos.coords.latitude, lon: pos.coords.longitude, tzone: DEFAULT_LOCATION.tzone },
          status: 'gps',
        });
      },
      () => fallbackToIP('Geolocation denied, using IP location.'),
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
