import { GlassPanel } from '../ui/GlassPanel';
import { usePanchang } from '../../hooks/useAstrology';
import { Shimmer } from '../ui/Shimmer';
import { AlertTriangle, Sparkles, Sunrise, Sunset } from 'lucide-react';

export const TodayPanchang = () => {
  const { data: panchang, isLoading, isError } = usePanchang();

  if (isError) {
    return (
      <GlassPanel
        className="p-4 w-64"
        style={{ borderColor: 'color-mix(in srgb, var(--status-bad) 35%, transparent)' }}
      >
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-display text-xs tracking-widest uppercase flex items-center gap-2" style={{ color: 'var(--status-bad)' }}>
            <AlertTriangle size={12} /> Offline
          </h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)] tracking-wide">Failed to sync celestial data</p>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel className="p-4 w-64 overflow-hidden relative" variant="gold">
      <div
        className="absolute top-0 right-0 px-2 py-0.5 text-[8px] tracking-[0.2em] uppercase font-data rounded-bl-lg"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--accent-gold) 10%, transparent)',
          color: 'color-mix(in srgb, var(--accent-gold) 60%, var(--text-secondary))',
        }}
      >
        {panchang?.provider || 'Syncing…'}
      </div>

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-display text-xs tracking-widest uppercase flex items-center gap-1.5" style={{ color: 'var(--accent-gold)' }}>
          <Sparkles size={12} /> Today's Panchang
        </h2>
        <div
          className={`w-2 h-2 rounded-full border ${isLoading ? 'animate-ping' : 'animate-pulse'}`}
          style={{ borderColor: 'var(--accent-warm)' }}
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Shimmer className="h-5 w-full opacity-10" />
          <div className="space-y-2">
            <Shimmer className="h-3 w-3/4 opacity-10" />
            <Shimmer className="h-3 w-5/6 opacity-10" />
            <Shimmer className="h-3 w-2/3 opacity-10" />
          </div>
        </div>
      ) : (
        <div className="space-y-2 flex flex-col text-sm">
          {panchang?.festivals && panchang.festivals.length > 0 && (
            <div className="mb-3 space-y-1.5">
              {panchang.festivals.slice(0, 3).map((event, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-2 flex items-start gap-2 group transition-all"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-gold) 10%, transparent)',
                    borderColor:     'color-mix(in srgb, var(--accent-gold) 20%, transparent)',
                    border: '1px solid',
                  }}
                >
                  <div className="mt-1">
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-gold)' }} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold tracking-wider uppercase leading-tight truncate" style={{ color: 'var(--accent-gold)' }}>
                      {event.name}
                    </span>
                    {event.description && (
                      <span className="text-[10px] text-[var(--text-secondary)] opacity-80 leading-snug line-clamp-2">
                        {event.description}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between border-b border-[var(--border-hairline)] pb-2 mb-2 text-xs">
            <span className="text-[var(--text-secondary)] tracking-widest uppercase">Paksha</span>
            <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--accent-warm)' }}>
              {panchang?.core.tithi.paksha}
            </span>
          </div>

          <div className="space-y-1 flex flex-col text-xs">
            {([
              ['Tithi',     panchang?.core.tithi.name],
              ['Nakshatra', panchang?.core.nakshatra.name],
              ['Yoga',      panchang?.core.yoga.name],
            ] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between items-center">
                <span className="text-[var(--text-secondary)] opacity-70">{k}</span>
                <span className="text-[var(--text-primary)] tracking-wide truncate ml-2">{v}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="uppercase tracking-widest flex items-center gap-1" style={{ color: 'var(--accent-gold)' }}>
                <Sunrise size={10} /> Sunrise
              </span>
              <span style={{ color: 'var(--accent-gold)' }} className="opacity-80 font-data">{panchang?.times.sunrise}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="uppercase tracking-widest flex items-center gap-1" style={{ color: 'var(--accent-warm-soft)' }}>
                <Sunset size={10} /> Sunset
              </span>
              <span style={{ color: 'var(--accent-warm-soft)' }} className="opacity-80 font-data">{panchang?.times.sunset}</span>
            </div>
          </div>
        </div>
      )}
    </GlassPanel>
  );
};
