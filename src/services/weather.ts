import axios from 'axios';

export interface DailyWeather {
  date: string;        // ISO yyyy-mm-dd
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  precipProb: number;  // %
}

export interface WeatherData {
  current: {
    temperature: number;
    apparent: number;
    weatherCode: number;
    windSpeed: number;
    humidity: number;
    isDay: boolean;
  };
  daily: DailyWeather[];
  timezone: string;
}

/** WMO weather-code → short label + emoji. https://open-meteo.com/en/docs */
export function describeWeather(code: number): { label: string; emoji: string } {
  if (code === 0) return { label: 'Clear sky', emoji: '☀️' };
  if (code === 1) return { label: 'Mostly clear', emoji: '🌤️' };
  if (code === 2) return { label: 'Partly cloudy', emoji: '⛅' };
  if (code === 3) return { label: 'Overcast', emoji: '☁️' };
  if (code === 45 || code === 48) return { label: 'Fog', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', emoji: '🌦️' };
  if (code >= 61 && code <= 67) return { label: 'Rain', emoji: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Snow', emoji: '🌨️' };
  if (code >= 80 && code <= 82) return { label: 'Rain showers', emoji: '🌧️' };
  if (code >= 85 && code <= 86) return { label: 'Snow showers', emoji: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorm', emoji: '⛈️' };
  return { label: 'Unknown', emoji: '🌡️' };
}

/**
 * Daily + current weather from Open-Meteo's free forecast API (no API key).
 * Returns up to 7 days starting from `date`.
 */
export async function getWeather(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: 7,
      },
      timeout: 8000,
    });
    const d = response.data ?? {};
    const cur = d.current ?? {};
    const dy = d.daily ?? {};
    const daily: DailyWeather[] = (dy.time ?? []).map((t: string, i: number) => ({
      date: t,
      weatherCode: Number(dy.weather_code?.[i] ?? 0),
      tempMax: Number(dy.temperature_2m_max?.[i] ?? 0),
      tempMin: Number(dy.temperature_2m_min?.[i] ?? 0),
      sunrise: String(dy.sunrise?.[i] ?? ''),
      sunset: String(dy.sunset?.[i] ?? ''),
      precipProb: Number(dy.precipitation_probability_max?.[i] ?? 0),
    }));
    return {
      current: {
        temperature: Number(cur.temperature_2m ?? 0),
        apparent: Number(cur.apparent_temperature ?? 0),
        weatherCode: Number(cur.weather_code ?? 0),
        windSpeed: Number(cur.wind_speed_10m ?? 0),
        humidity: Number(cur.relative_humidity_2m ?? 0),
        isDay: Number(cur.is_day ?? 1) === 1,
      },
      daily,
      timezone: String(d.timezone ?? 'UTC'),
    };
  } catch {
    return null;
  }
}
