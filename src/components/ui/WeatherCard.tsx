import { Droplets, Wind, Thermometer, CloudSun } from 'lucide-react';
import { useWeather } from '../../hooks/useWeather';
import { describeWeather } from '../../services/weather';
import { useLocationStore } from '../../store/useLocationStore';
import { Skeleton } from './Skeleton';

interface WeatherCardProps {
  /** Show the multi-day forecast strip below the current conditions. */
  showForecast?: boolean;
  className?: string;
}

const dayName = (iso: string) => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' });
};

export const WeatherCard = ({ showForecast = true, className }: WeatherCardProps) => {
  const { data, isLoading } = useWeather();
  const city = useLocationStore(s => s.city);

  if (isLoading) {
    return <Skeleton variant="card" className={className ?? 'h-40'} />;
  }
  if (!data) {
    return (
      <div className={`rounded-xl border p-4 ${className ?? ''}`} style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
        <span className="eyebrow flex items-center gap-1.5 mb-2"><CloudSun size={10} /> Weather</span>
        <p className="text-xs text-[var(--text-secondary)]">Weather unavailable for this location right now.</p>
      </div>
    );
  }

  const cur = data.current;
  const { label, emoji } = describeWeather(cur.weatherCode);

  return (
    <div className={`rounded-xl border p-4 ${className ?? ''}`} style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}>
      <span className="eyebrow flex items-center gap-1.5 mb-3">
        <CloudSun size={10} /> Weather{city ? ` · ${city}` : ''}
      </span>

      <div className="flex items-center gap-4">
        <span className="text-4xl leading-none" aria-hidden>{emoji}</span>
        <div>
          <div className="font-display text-3xl text-[var(--text-primary)] tracking-tight leading-none">
            {Math.round(cur.temperature)}°
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">{label}</div>
        </div>
        <div className="ml-auto space-y-1 text-right">
          <div className="flex items-center gap-1.5 justify-end text-[11px] text-[var(--text-secondary)] font-data">
            <Thermometer size={11} className="text-[var(--accent-warm)]" /> Feels {Math.round(cur.apparent)}°
          </div>
          <div className="flex items-center gap-1.5 justify-end text-[11px] text-[var(--text-secondary)] font-data">
            <Droplets size={11} className="text-[var(--accent-cool)]" /> {cur.humidity}%
          </div>
          <div className="flex items-center gap-1.5 justify-end text-[11px] text-[var(--text-secondary)] font-data">
            <Wind size={11} className="text-[var(--text-tertiary)]" /> {Math.round(cur.windSpeed)} km/h
          </div>
        </div>
      </div>

      {showForecast && data.daily.length > 1 && (
        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] grid grid-cols-7 gap-1">
          {data.daily.slice(0, 7).map((d, i) => {
            const w = describeWeather(d.weatherCode);
            return (
              <div key={d.date} className="flex flex-col items-center gap-1 py-1 rounded-lg" style={i === 0 ? { backgroundColor: 'color-mix(in srgb, var(--accent-gold) 10%, transparent)' } : undefined}>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">{i === 0 ? 'Today' : dayName(d.date)}</span>
                <span className="text-base leading-none" aria-label={w.label}>{w.emoji}</span>
                <span className="text-[10px] font-data text-[var(--text-primary)]">{Math.round(d.tempMax)}°</span>
                <span className="text-[10px] font-data text-[var(--text-tertiary)]">{Math.round(d.tempMin)}°</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
