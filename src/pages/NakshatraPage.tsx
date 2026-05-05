import { useEffect, useState, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { NAKSHATRAS } from '../data/nakshatras';
import { usePanchang } from '../hooks/useAstrology';
import { PageShell } from '../components/ui/PageShell';
import { Skeleton } from '../components/ui/Skeleton';

export const NakshatraPage = () => {
  const { data: panchang, isLoading } = usePanchang();
  const [moonAngle, setMoonAngle] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeIndex = useMemo(() => {
    if (!panchang) return -1;
    return NAKSHATRAS.findIndex((n) => n.name === panchang.core.nakshatra.name);
  }, [panchang]);

  const requestRef = useRef<number>(0);

  useEffect(() => {
    const animate = (time: number) => {
      const seconds = time / 1000;
      setMoonAngle((seconds % 27) * (360 / 27));
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const segmentAngle = 360 / 27;
  const focused = hoveredIndex !== null ? NAKSHATRAS[hoveredIndex] : (activeIndex >= 0 ? NAKSHATRAS[activeIndex] : null);

  return (
    <PageShell title="Nakshatra Wheel" subtitle="The 27 lunar mansions" maxWidth="7xl" scrollable={false}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-6 items-start">
        {/* The wheel */}
        <div className="flex justify-center">
          <div
            className="relative w-[320px] h-[320px] md:w-[520px] md:h-[520px] flex items-center justify-center transition-transform duration-700 hover:rotate-1"
            style={{ perspective: '1200px' }}
          >
            <div className="relative w-full h-full flex items-center justify-center" style={{ transform: 'rotateX(40deg)' }}>
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <radialGradient id="hub-gradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor="var(--accent-gold)" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>

                <circle cx="50" cy="50" r="12" fill="url(#hub-gradient)" />

                {NAKSHATRAS.map((n, i) => {
                  const rotation = i * segmentAngle;
                  const isActive = i === activeIndex;
                  const isHovered = i === hoveredIndex;
                  const fill = isActive
                    ? 'color-mix(in srgb, var(--accent-gold) 22%, transparent)'
                    : isHovered
                    ? 'color-mix(in srgb, var(--accent-gold) 12%, transparent)'
                    : 'var(--bg-subtle)';
                  const stroke = isActive
                    ? 'var(--accent-gold)'
                    : isHovered
                    ? 'color-mix(in srgb, var(--accent-gold) 60%, transparent)'
                    : 'var(--border-default)';
                  return (
                    <g
                      key={n.id}
                      transform={`rotate(${rotation} 50 50)`}
                      onMouseEnter={() => setHoveredIndex(i)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <path
                        d="M 50 50 L 50 5 A 45 45 0 0 1 60.3 6.4 Z"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive || isHovered ? 0.25 : 0.1}
                        className="transition-all duration-300"
                      />
                      <text
                        x="50" y="8"
                        fontSize="1.2"
                        fill={isActive ? 'var(--accent-gold)' : isHovered ? 'var(--accent-warm)' : 'var(--text-tertiary)'}
                        textAnchor="middle"
                        className="font-display tracking-tight pointer-events-none"
                        transform={`rotate(${segmentAngle / 2} 50 50)`}
                      >
                        {n.name}
                      </text>
                    </g>
                  );
                })}

                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-hairline)" strokeWidth="0.2" />

                <g transform={`rotate(${moonAngle} 50 50)`}>
                  <circle cx="50" cy="5" r="1.4" fill="var(--accent-cool)" opacity="0.5" />
                  <circle cx="50" cy="5" r="0.8" fill="var(--accent-cool)" />
                  <path d="M 50 5 L 50 50" stroke="var(--accent-cool)" strokeWidth="0.05" opacity="0.3" strokeDasharray="1 1" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Detail card */}
        <motion.aside
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-4"
        >
          <section
            className="p-5 rounded-lg border"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
          >
            {isLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton variant="line" className="w-24 h-3" />
                <Skeleton variant="line" className="w-40 h-7" />
                <Skeleton variant="line" className="w-32 h-5" />
              </div>
            ) : focused ? (
              <>
                <span className="text-[10px] text-[var(--text-tertiary)] tracking-[0.25em] uppercase mb-1 block">
                  {hoveredIndex !== null ? 'Hovering' : 'Live mansion'}
                </span>
                <h2 className="font-display text-2xl text-[var(--accent-gold)] tracking-tight mb-1">{focused.name}</h2>
                <p className="font-dev-heading text-xl text-[var(--text-secondary)] mb-3">{focused.nameHindi}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <Row label="Lord" value={focused.lord} />
                  <Row label="Deity" value={focused.deity} />
                  <Row label="Symbol" value={focused.symbol} />
                  <Row label="Quality" value={focused.quality} />
                  <Row label="Nature" value={focused.nature} />
                  <Row label="Range" value={`${focused.degreeStart.toFixed(1)}° – ${focused.degreeEnd.toFixed(1)}°`} />
                </div>
              </>
            ) : null}
          </section>

          {panchang && (
            <section
              className="p-5 rounded-lg border"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
            >
              <h3 className="font-display text-sm text-[var(--text-primary)] tracking-tight border-b border-[var(--border-default)] pb-2 mb-3">
                Today's Sky
              </h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <Row label="Tithi" value={panchang.core.tithi.name} />
                <Row label="Paksha" value={panchang.core.tithi.paksha} />
                <Row label="Yoga" value={panchang.core.yoga.name} />
                <Row label="Karana" value={panchang.core.karana.name} />
              </div>
              <p className="text-[10px] text-[var(--text-tertiary)] tracking-widest uppercase opacity-70 mt-3">{panchang.provider}</p>
            </section>
          )}
        </motion.aside>
      </div>
    </PageShell>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col p-2 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">{label}</span>
    <span className="text-[var(--text-primary)] truncate">{value}</span>
  </div>
);

export default NakshatraPage;
