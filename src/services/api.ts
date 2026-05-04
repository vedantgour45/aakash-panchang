import axios from 'axios';

// Base Axios instance
export const api = axios.create({
  timeout: 10000,
});

// NASA API specific instance
export const nasaApi = axios.create({
  baseURL: 'https://api.nasa.gov',
  timeout: 10000,
  params: {
    api_key: import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'
  }
});

// NOAA / Space weather
export const spaceWeatherApi = axios.create({
  baseURL: 'https://services.swpc.noaa.gov/products',
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
