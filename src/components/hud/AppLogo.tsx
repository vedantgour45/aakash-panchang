import { useState, useEffect } from 'react';

export const AppLogo = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3">
        {/* Cosmic solar emblem */}
        <div className="relative w-9 h-9 flex-shrink-0">
          <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            {/* Outer orbit ring */}
            <circle cx="18" cy="18" r="16" stroke="rgba(230,195,135,0.3)" strokeWidth="0.5" strokeDasharray="2 3" />
            {/* Inner glow circle */}
            <circle cx="18" cy="18" r="10" stroke="rgba(230,195,135,0.6)" strokeWidth="0.5" />
            {/* Sun core */}
            <circle cx="18" cy="18" r="6" fill="url(#logoGrad)" />
            {/* 8 rays */}
            {Array.from({ length: 8 }, (_, i) => {
              const angle = (i * 45 * Math.PI) / 180;
              const r1 = 8, r2 = 13;
              return (
                <line
                  key={i}
                  x1={18 + Math.cos(angle) * r1}
                  y1={18 + Math.sin(angle) * r1}
                  x2={18 + Math.cos(angle) * r2}
                  y2={18 + Math.sin(angle) * r2}
                  stroke="rgba(230,195,135,0.5)"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                />
              );
            })}
            {/* Planet dot */}
            <circle cx="18" cy="4" r="1.5" fill="#88AAFF" />
            <defs>
              <radialGradient id="logoGrad" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fff8e0" />
                <stop offset="60%" stopColor="#ffc040" />
                <stop offset="100%" stopColor="#ff6800" />
              </radialGradient>
            </defs>
          </svg>
          {/* Glow behind the SVG */}
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-md -z-10" />
        </div>

        <div>
          <h1 className="font-display text-xl tracking-widest text-primary leading-none">
            AKASH <span className="text-gold">PANCHANG</span>
          </h1>
          <p className="text-xs font-data text-tertiary tracking-[0.3em] mt-0.5 opacity-70">COSMIC CALENDAR</p>
        </div>
      </div>

      {/* Live clock */}
      <div className="text-xs font-data text-secondary tracking-wider ml-12 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block shadow-[0_0_6px_rgba(74,222,128,0.8)]" />
        {time.toLocaleTimeString('en-IN', { hour12: true })} IST
      </div>
    </div>
  );
};
