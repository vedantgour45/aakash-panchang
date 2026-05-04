import { GlassPanel } from '../ui/GlassPanel';
import { usePanchang } from '../../hooks/useAstrology';
import { Shimmer } from '../ui/Shimmer';

export const TodayPanchang = () => {
  const { data: panchang, isLoading, isError } = usePanchang();

  if (isError) {
    return (
      <GlassPanel className="p-4 w-64 border-red-500/30">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-display text-base tracking-widest text-red-400 uppercase">Offline</h2>
        </div>
        <p className="text-sm text-secondary tracking-widest uppercase">Failed to sync celestial data</p>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel className="p-4 w-64 border-gold-dim overflow-hidden relative">
      <div className="absolute top-0 right-0 px-2 py-0.5 bg-gold/10 text-[7px] text-gold/40 tracking-[0.2em] uppercase font-data rounded-bl-lg">
        {panchang?.provider || 'Syncing...'}
      </div>

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-display text-base tracking-widest text-gold drop-shadow-[0_0_8px_rgba(230,195,135,0.4)] transition-all uppercase">Today's Panchang</h2>
        <div className={`w-2 h-2 rounded-full border border-saffron ${isLoading ? 'animate-ping' : 'animate-pulse'}`} />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Shimmer className="h-6 w-full opacity-10" />
          <div className="space-y-2">
            <Shimmer className="h-3 w-3/4 opacity-10" />
            <Shimmer className="h-3 w-5/6 opacity-10" />
            <Shimmer className="h-3 w-2/3 opacity-10" />
          </div>
          <div className="pt-4 border-t border-white/5 space-y-2">
            <Shimmer className="h-3 w-1/2 opacity-10" />
            <Shimmer className="h-3 w-1/3 opacity-10" />
          </div>
        </div>
      ) : (
        <div className="space-y-2 flex flex-col font-data text-sm">
          {panchang?.festivals && panchang.festivals.length > 0 && (
            <div className="mb-4 space-y-2">
              {panchang.festivals.slice(0, 3).map((event, idx) => (
                <div key={idx} className="bg-gold/10 border border-gold/20 rounded-lg p-2 flex items-start gap-2 group hover:bg-gold/20 transition-all">
                  <div className="mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-gold font-bold tracking-wider uppercase leading-none mb-1">{event.name}</span>
                    {event.description && <span className="text-xs text-secondary/60 opacity-80 leading-none">{event.description}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between border-b border-white/5 pb-2 mb-2">
            <span className="text-secondary tracking-widest text-base uppercase">Paksha (Phase)</span>
            <span className="text-primary tracking-widest text-base uppercase font-bold text-solar">{panchang?.core.tithi.paksha}</span>
          </div>

          <div className="space-y-1.5 flex flex-col font-data text-base md:text-sm">
            <div className="flex justify-between group transition-all duration-300">
              <span className="text-secondary opacity-70 group-hover:opacity-100 group-hover:text-gold">Tithi</span>
              <span className="text-primary tracking-wide group-hover:translate-x-[-4px] transition-transform">{panchang?.core.tithi.name}</span>
            </div>
            <div className="flex justify-between group transition-all duration-300">
              <span className="text-secondary opacity-70 group-hover:opacity-100 group-hover:text-gold">Nakshatra</span>
              <span className="text-primary tracking-wide group-hover:translate-x-[-4px] transition-transform">{panchang?.core.nakshatra.name}</span>
            </div>
            <div className="flex justify-between group transition-all duration-300">
              <span className="text-secondary opacity-70 group-hover:opacity-100 group-hover:text-gold">Yoga</span>
              <span className="text-primary tracking-wide group-hover:translate-x-[-4px] transition-transform">{panchang?.core.yoga.name}</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
            <div className="flex justify-between items-center text-base tracking-widest group">
              <span className="text-gold-dim uppercase group-hover:text-gold-bright transition-colors">Sunrise</span>
              <span className="text-gold opacity-80">{panchang?.times.sunrise}</span>
            </div>
            <div className="flex justify-between items-center text-base tracking-widest group">
              <span className="text-saffron uppercase group-hover:text-saffron-dim transition-colors">Sunset</span>
              <span className="text-saffron-dim opacity-80">{panchang?.times.sunset}</span>
            </div>
          </div>
        </div>
      )}
    </GlassPanel>
  );
};
