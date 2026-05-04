import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number, decimals: number = 2): string {
  return num.toFixed(decimals);
}

export function formatDistance(km: number): string {
  if (km >= 1000000) return `${(km / 1000000).toFixed(2)}M km`;
  if (km >= 1000) return `${(km / 1000).toFixed(2)}K km`;
  return `${km.toFixed(0)} km`;
}

export function degToRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function radToDeg(rad: number): number {
  return rad * (180 / Math.PI);
}

export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

export function formatDate(date: Date): string {
  const day = date.getDate();
  const month = date.toLocaleString('default', { month: 'short' });
  const year = date.getFullYear();
  return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
}

export function daysBetween(date1: Date, date2: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((date2.getTime() - date1.getTime()) / msPerDay);
}

export function isDevanagari(text: string | undefined | null): boolean {
  if (!text) return false;
  return /[\u0900-\u097F]/.test(text);
}

export function getTypographyClass(text: string | undefined | null, isHeading: boolean = false): string {
  if (!text) return '';
  if (isDevanagari(text)) {
    return isHeading 
      ? 'font-dev-heading tracking-wide' 
      : 'font-dev-body tracking-wide';
  }
  return isHeading 
    ? 'font-display tracking-widest uppercase' 
    : 'font-sans';
}
