import { GlassPanel } from '../ui/GlassPanel';
import { Skeleton } from '../ui/Skeleton';
import { useSkyTonight } from '../../hooks/useSkyTonight';
import { useLocationStore } from '../../store/useLocationStore';
import { Eye, EyeOff } from 'lucide-react';

export const SkyTonight = () => {
  const city = useLocationStore(s => s.city);
  const { data, isLoading, isError } = useSkyTonight();

  const visible = (data ?? []).slice(0, 5);

  return (
    <GlassPanel className="p-4 w-64 backdrop-blur-xl bg-void/40 border-gold/10">
      <div className="flex items-center gap-2 mb-3 border-b border-white/5 pb-2">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
        <h3 className="font-display text-sm tracking-[0.3em] text-secondary uppercase truncate">
          Sky Tonight — {city}
        </h3>
      </div>

      <div className="space-y-2.5">
        {isLoading
          ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} variant="line" className="h-5" />)
          : isError
          ? <p className="text-xs text-secondary">Unable to compute visibility.</p>
          : visible.map((p) => (
              <div key={p.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm" style={{ color: 'var(--color-gold)' }}>{p.symbol}</span>
                  <span className="font-display text-sm text-primary group-hover:text-gold transition-colors">{p.name}</span>
                  {p.isRetrograde && (
                    <span className="text-[9px] text-bad bg-bad/10 px-1 rounded font-bold">R</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {p.isVisible ? (
                    <>
                      <Eye size={11} className="text-good" />
                      <span className="text-xs font-data text-good">{p.altitudeDeg ?? 0}°</span>
                    </>
                  ) : (
                    <>
                      <EyeOff size={11} className="text-tertiary" />
                      <span className="text-xs font-data text-tertiary">{p.riseTime}</span>
                    </>
                  )}
                </div>
              </div>
            ))}
      </div>
    </GlassPanel>
  );
};
