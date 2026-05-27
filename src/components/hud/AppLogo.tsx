import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const LogoMark = () => (
  <div className="relative w-8 h-8 flex-shrink-0">
    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <circle cx="18" cy="18" r="16" stroke="color-mix(in srgb, var(--accent-gold) 50%, transparent)" strokeWidth="0.5" strokeDasharray="2 3" />
      <circle cx="18" cy="18" r="10" stroke="color-mix(in srgb, var(--accent-gold) 70%, transparent)" strokeWidth="0.5" />
      <circle cx="18" cy="18" r="6" fill="url(#logoGrad)" />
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
            stroke="color-mix(in srgb, var(--accent-gold) 60%, transparent)"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        );
      })}
      <circle cx="18" cy="4" r="1.5" fill="var(--accent-cool)" />
      <defs>
        <radialGradient id="logoGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff8e0" />
          <stop offset="60%" stopColor="#ff801f" />
          <stop offset="100%" stopColor="#ff5900" />
        </radialGradient>
      </defs>
    </svg>
  </div>
);

export const AppLogo = () => {
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    if (!isLanding) return; // clock only ticks on the cosmos view
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [isLanding]);

  // Compact single-row wordmark on inner pages so it never crowds the page title.
  if (!isLanding) {
    return (
      <div className="flex items-center gap-2.5">
        <LogoMark />
        <h1 className="font-display text-base tracking-tight text-[var(--text-primary)] leading-none">
          Akash <span className="text-[var(--accent-warm)]">Panchang</span>
        </h1>
      </div>
    );
  }

  // Full identity block on the landing cosmos.
  return (
    <div className="flex items-center gap-3">
      <LogoMark />
      <div className="leading-none">
        <h1 className="font-display text-lg md:text-xl tracking-tight text-[var(--text-primary)] leading-none">
          Akash <span className="text-[var(--accent-warm)]">Panchang</span>
        </h1>
        <p className="text-[10px] font-data text-[var(--text-tertiary)] tracking-[0.14em] mt-1 uppercase flex items-center gap-2">
          <span
            className="w-1.5 h-1.5 rounded-full inline-block"
            style={{
              backgroundColor: 'var(--status-good)',
              boxShadow: '0 0 6px color-mix(in srgb, var(--status-good) 80%, transparent)',
            }}
          />
          {time.toLocaleTimeString('en-IN', { hour12: true })} IST
        </p>
      </div>
    </div>
  );
};
