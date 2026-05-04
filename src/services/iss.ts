import axios from 'axios';
import type { ISSPosition, AstronautList } from '../types/api';

const ISS_BASE_URL = 'http://api.open-notify.org';

// Open-Notify — ISS real-time position
export async function getISSPosition(): Promise<ISSPosition> {
  const response = await axios.get(`${ISS_BASE_URL}/iss-now.json`, { timeout: 10000 });
  return {
    latitude: Number(response.data.iss_position.latitude),
    longitude: Number(response.data.iss_position.longitude),
    timestamp: Number(response.data.timestamp),
  };
}

// ISS crew
export async function getISSCrew(): Promise<AstronautList> {
  const response = await axios.get(`${ISS_BASE_URL}/astros.json`, { timeout: 10000 });
  return {
    message: response.data.message,
    number: response.data.number,
    people: response.data.people.map((p: Record<string, unknown>) => ({
      name: String(p.name),
      craft: String(p.craft),
    })),
  };
}
