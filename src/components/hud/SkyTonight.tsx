import { GlassPanel } from '../ui/GlassPanel';
import { PLANETS } from '../../data/planets';

export const SkyTonight = () => {
  // Mock visibility data derived from our planet constant
  // Normally would use a lookup table based on date/location
  return (
    <GlassPanel className="p-4 w-64 backdrop-blur-xl bg-void/40 border-gold/10">
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
        <h3 className="font-display text-base tracking-[0.4em] text-secondary uppercase">Sky Tonight — Bengaluru</h3>
      </div>
      
      <div className="space-y-3">
        {PLANETS.slice(0, 5).map((planet) => {
          const isVisible = planet.distance % 3 !== 0; // deterministic mock
          
          return (
            <div key={planet.name} className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: planet.color }} />
                <span className="font-display text-base text-primary group-hover:text-gold transition-colors">{planet.displayName}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className={`text-xs font-data tracking-widest ${isVisible ? 'text-green-400' : 'text-red-400'}`}>
                  {isVisible ? 'VISIBLE' : 'SET'}
                </span>
                {isVisible && (
                  <span className="text-xs text-tertiary font-data uppercase opacity-60">East / 42° Elev</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center bg-white/5 px-2 py-1.5 rounded">
        <span className="text-sm text-secondary font-display tracking-widest">NEXT EVENT:</span>
        <span className="text-xs text-gold font-data tracking-widest uppercase">Moon-Saturn Conj</span>
      </div>
    </GlassPanel>
  );
};
