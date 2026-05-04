export const MoonPhaseStrip = () => {
  const moonPhases = [
    { title: 'Amavasya', phase: 0 },
    { title: 'Shukla Pratipada', phase: 6.6 },
    { title: 'Shukla Ashtami', phase: 50 },
    { title: 'Shukla Chaturdashi', phase: 93 },
    { title: 'Purnima', phase: 100 },
    { title: 'Krishna Pratipada', phase: 93 },
    { title: 'Krishna Ashtami', phase: 50 },
    { title: 'Krishna Chaturdashi', phase: 6.6 },
  ];

  return (
    <div className="flex flex-col items-center justify-center my-8">
      <h3 className="text-secondary font-display text-base tracking-widest uppercase mb-4 opacity-80">
        Lunar Progression
      </h3>
      <div className="flex gap-4 md:gap-8 overflow-x-auto px-4 max-w-full pb-4 scrollbar-hide">
        {moonPhases.map((moon, index) => {
          // A CSS trick to mimic moon phases with dual boxes
          const isWaxing = index <= 4;
          
          return (
            <div key={index} className="flex flex-col items-center gap-3 shrink-0">
              <div 
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-moon-silver relative overflow-hidden flex"
                style={{
                  boxShadow: moon.phase === 100 ? '0 0 16px rgba(221,238,255,0.6)' : 'none'
                }}
              >
                {/* Dark obscuration overlay */}
                <div 
                  className="absolute inset-0 bg-void"
                  style={{
                    transform: isWaxing ? `translateX(-${moon.phase}%)` : `translateX(${100 - moon.phase}%)`,
                    borderRadius: '50% 50% 50% 50% / 100% 100% 100% 100%',
                    transformOrigin: isWaxing ? 'left' : 'right',
                    width: '100%'
                  }}
                />
              </div>
              <span className="text-sm text-tertiary font-data uppercase tracking-wider text-center max-w-[60px]">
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
