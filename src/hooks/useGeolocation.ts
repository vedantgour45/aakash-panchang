import { useState, useEffect } from 'react';
import { getLocationFromIP } from '../services/geocoding';

export interface GeolocationResult {
  lat: number;
  lng: number;
  city: string;
  country: string;
  error: string | null;
}

export function useGeolocation() {
  const [location, setLocation] = useState<GeolocationResult>({
    lat: Number(import.meta.env.VITE_DEFAULT_LAT) || 12.9716,
    lng: Number(import.meta.env.VITE_DEFAULT_LNG) || 77.5946,
    city: 'Bengaluru',
    country: 'India',
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      getLocationFromIP().then(ipLoc => {
        setLocation(prev => ({
          ...prev,
          lat: ipLoc.lat,
          lng: ipLoc.lng,
          city: ipLoc.city || prev.city,
          country: ipLoc.country || prev.country,
        }));
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(prev => ({
          ...prev,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }));
      },
      () => {
        getLocationFromIP().then(ipLoc => {
          setLocation(prev => ({
            ...prev,
            lat: ipLoc.lat,
            lng: ipLoc.lng,
            city: ipLoc.city || prev.city,
            country: ipLoc.country || prev.country,
            error: 'Geolocation denied, using IP-based location',
          }));
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  return location;
}
