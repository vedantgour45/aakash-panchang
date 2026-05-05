import { usePanchang } from '../../hooks/useAstrology';
import { cn } from '../../lib/utils';

const PHASES = [
  { title: 'Amavasya',          tithi: 'Amavasya',           phase: 0,    paksha: 'Krishna' },
  { title: 'Shukla Pratipada',  tithi: 'Pratipada',          phase: 6.6,  paksha: 'Shukla' },
  { title: 'Shukla Ashtami',    tithi: 'Ashtami',            phase: 50,   paksha: 'Shukla' },
  { title: 'Shukla Chaturdashi',tithi: 'Chaturdashi',        phase: 93,   paksha: 'Shukla' },
  { title: 'Purnima',           tithi: 'Purnima',            phase: 100,  paksha: 'Shukla' },
  { title: 'Krishna Pratipada', tithi: 'Pratipada',          phase: 93,   paksha: 'Krishna' },
  { title: 'Krishna Ashtami',   tithi: 'Ashtami',            phase: 50,   paksha: 'Krishna' },
  { title: 'Krishna Chaturdashi',tithi: 'Chaturdashi',       phase: 6.6,  paksha: 'Krishna' },
];

export const MoonPhaseStrip = () => {
  const { data: panchang } = usePanchang();
  const currentTithi = panchang?.core.tithi.name;
  const currentPaksha = panchang?.core.tithi.paksha;

  return (
    <div className="flex flex-col items-center justify-center my-8">
      <h3 className="text-secondary font-display text-sm tracking-widest uppercase mb-4 opacity-80">
        Lunar Progression
      </h3>
      <div className="flex gap-4 md:gap-8 overflow-x-auto px-4 max-w-full pb-4">
        {PHASES.map((moon, index) => {
          const isWaxing = index <= 4;
          const isActive = currentTithi === moon.tithi && currentPaksha === moon.paksha;

          return (
            <div key={index} className="flex flex-col items-center gap-3 shrink-0">
              <div
                className={cn(
                  'w-10 h-10 md:w-12 md:h-12 rounded-full bg-moon-silver relative overflow-hidden flex transition-all',
                  isActive && 'ring-2 ring-gold ring-offset-2 ring-offset-void scale-110',
                )}
                style={{
                  boxShadow: moon.phase === 100 ? '0 0 16px rgba(221,238,255,0.6)' : isActive ? '0 0 18px var(--color-gold)' : 'none',
                }}
              >
                <div
                  className="absolute inset-0 bg-void"
                  style={{
                    transform: isWaxing ? `translateX(-${moon.phase}%)` : `translateX(${100 - moon.phase}%)`,
                    borderRadius: '50% 50% 50% 50% / 100% 100% 100% 100%',
                    transformOrigin: isWaxing ? 'left' : 'right',
                    width: '100%',
                  }}
                />
              </div>
              <span className={cn(
                'text-xs font-data uppercase tracking-wider text-center max-w-[60px] leading-tight',
                isActive ? 'text-gold' : 'text-tertiary',
              )}>
                {moon.title}
              </span>
            </div>
          );
        })}
      </div>
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-gold-dim to-transparent opacity-30 mt-4 max-w-2xl" />
    </div>
  );
};
