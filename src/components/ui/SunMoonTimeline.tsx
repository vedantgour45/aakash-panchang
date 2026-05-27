import { useEffect, useMemo, useState } from 'react';
import { Sunrise, Sunset, ArrowUp, ArrowDown, Moon as MoonIcon } from 'lucide-react';
import { MoonPhase } from './MoonPhase';

interface SunMoonTimelineProps {
  sunrise?: string;
  sunset?: string;
  moonrise?: string;
  moonset?: string;
  /** Live "now" indicator — only meaningful for today. */
  showNow?: boolean;
  /** Optional moon phase for the central glyph. */
  moonIllumination?: number;
  moonWaxing?: boolean;
}

/* ── geometry (viewBox units) ───────────────────────────── */
const W = 1000;
const H = 340;
const PADX = 64;
const HORIZON = 210;
const SUN_AMP = 158;
const MOON_AMP = 132;

/** Parse "5:25 AM" / "17:41" / "5:25" → minutes from midnight, or null. */
function toMinutes(s?: string): number | null {
  if (!s) return null;
  const m = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3]?.toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

const xFor = (m: number) => PADX + (m / 1440) * (W - 2 * PADX);
const leftPct = (m: number) => (xFor(m) / W) * 100;
const topPct = (y: number) => (y / H) * 100;

/**
 * Sample an above-horizon arc between rise and set, splitting into separate
 * polylines when the body's visible window wraps past midnight (so we never
 * draw a horizontal seam across the panel).
 */
function arcSegments(rise: number, set: number, amp: number): string[][] {
  const r = rise;
  let s = set;
  if (s <= r) s += 1440; // wraps midnight
  const D = s - r;
  const N = 90;
  const segs: string[][] = [];
  let cur: string[] = [];
  let prevDay = Math.floor(r / 1440);

  for (let i = 0; i <= N; i++) {
    const t = r + (D * i) / N;
    const p = i / N;
    const y = HORIZON - amp * Math.sin(p * Math.PI);
    const day = Math.floor(t / 1440);
    if (day !== prevDay && cur.length) {
      segs.push(cur);
      cur = [];
    }
    prevDay = day;
    cur.push(`${xFor(t % 1440).toFixed(1)},${y.toFixed(1)}`);
  }
  if (cur.length) segs.push(cur);
  return segs;
}

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24];
const hourLabel = (h: number) => {
  const hh = h % 24;
  if (hh === 0) return '12AM';
  if (hh === 12) return '12PM';
  return hh < 12 ? `${hh}AM` : `${hh - 12}PM`;
};

const STARS = Array.from({ length: 28 }, (_, i) => ({
  cx: (i * 137.5) % W,
  cy: (i * 53) % (HORIZON - 30) + 8,
  r: (i % 3) * 0.6 + 0.6,
  o: ((i % 4) + 2) / 10,
}));

const TimeLabel = ({
  m, time, icon: Icon, color, row,
}: { m: number; time: string; icon: typeof Sunrise; color: string; row: 0 | 1 }) => (
  <div
    className="absolute -translate-x-1/2 flex items-center gap-1.5 whitespace-nowrap"
    style={{ left: `${leftPct(m)}%`, top: `${topPct(row === 0 ? HORIZON + 42 : HORIZON + 78)}%` }}
  >
    <Icon size={14} style={{ color }} />
    <span className="font-display text-sm font-semibold" style={{ color }}>{time}</span>
  </div>
);

export const SunMoonTimeline = ({
  sunrise, sunset, moonrise, moonset, showNow = true, moonIllumination, moonWaxing,
}: SunMoonTimelineProps) => {
  const [nowMins, setNowMins] = useState(() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
  useEffect(() => {
    if (!showNow) return;
    const id = setInterval(() => { const d = new Date(); setNowMins(d.getHours() * 60 + d.getMinutes()); }, 60_000);
    return () => clearInterval(id);
  }, [showNow]);

  const sr = toMinutes(sunrise);
  const ss = toMinutes(sunset);
  const mr = toMinutes(moonrise);
  const ms = toMinutes(moonset);

  const sunArc = useMemo(() => (sr !== null && ss !== null ? arcSegments(sr, ss, SUN_AMP) : []), [sr, ss]);
  const moonArc = useMemo(() => (mr !== null && ms !== null ? arcSegments(mr, ms, MOON_AMP) : []), [mr, ms]);

  // Daylight fill polygon (under the sun arc, down to horizon).
  const dayFill = useMemo(() => {
    if (sr === null || ss === null || !sunArc[0]) return null;
    return `${sunArc[0].join(' ')} ${xFor(ss).toFixed(1)},${HORIZON} ${xFor(sr).toFixed(1)},${HORIZON}`;
  }, [sunArc, sr, ss]);

  // Current sun position (only while it's above the horizon).
  const sunNow = useMemo(() => {
    if (!showNow || sr === null || ss === null || nowMins < sr || nowMins > ss) return null;
    const p = (nowMins - sr) / (ss - sr);
    return { x: xFor(nowMins), y: HORIZON - SUN_AMP * Math.sin(p * Math.PI) };
  }, [showNow, sr, ss, nowMins]);

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="color-mix(in srgb, var(--accent-cool) 12%, var(--canvas))" />
            <stop offset="100%" stopColor="var(--canvas)" />
          </linearGradient>
          <linearGradient id="dayfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="color-mix(in srgb, var(--accent-warm-soft) 55%, transparent)" />
            <stop offset="100%" stopColor="color-mix(in srgb, var(--accent-gold) 4%, transparent)" />
          </linearGradient>
          <linearGradient id="nightfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="color-mix(in srgb, var(--accent-cool) 22%, transparent)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <radialGradient id="sunCore" cx="40%" cy="40%" r="60%">
            <stop offset="0%"  stopColor="#fff6d8" />
            <stop offset="55%" stopColor="#ffb13d" />
            <stop offset="100%" stopColor="#ff7a1f" />
          </radialGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor="color-mix(in srgb, var(--accent-gold) 70%, transparent)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        {/* Panel background + stars */}
        <rect x="0" y="0" width={W} height={H} fill="url(#sky)" rx="16" />
        {STARS.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}

        {/* Hour gridlines */}
        {HOURS.map((h) => (
          <line
            key={h}
            x1={xFor(h * 60)} y1={28} x2={xFor(h * 60)} y2={HORIZON}
            stroke="color-mix(in srgb, var(--text-tertiary) 22%, transparent)"
            strokeWidth="1" strokeDasharray="2 6"
          />
        ))}

        {/* Daylight + night fills */}
        {dayFill && <polygon points={dayFill} fill="url(#dayfill)" opacity="0.9" />}
        {moonArc.map((seg, i) => (
          <polygon
            key={`mf-${i}`}
            points={`${seg.join(' ')} ${seg[seg.length - 1].split(',')[0]},${HORIZON} ${seg[0].split(',')[0]},${HORIZON}`}
            fill="url(#nightfill)" opacity="0.5"
          />
        ))}

        {/* Horizon line */}
        <line x1={PADX / 2} y1={HORIZON} x2={W - PADX / 2} y2={HORIZON} stroke="color-mix(in srgb, var(--text-tertiary) 45%, transparent)" strokeWidth="1.5" />

        {/* Moon arc (dashed lavender) */}
        {moonArc.map((seg, i) => (
          <polyline
            key={`m-${i}`}
            points={seg.join(' ')}
            fill="none"
            stroke="var(--accent-cool)"
            strokeWidth="2.5"
            strokeDasharray="7 7"
            strokeLinecap="round"
            opacity="0.85"
          />
        ))}

        {/* Sun arc (solid glowing yellow) */}
        {sunArc.map((seg, i) => (
          <polyline
            key={`s-${i}`}
            points={seg.join(' ')}
            fill="none"
            stroke="var(--accent-gold)"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 6px color-mix(in srgb, var(--accent-gold) 60%, transparent))' }}
          />
        ))}

        {/* Horizon markers */}
        {sr !== null && <HorizonDot x={xFor(sr)} color="var(--accent-gold)" drop />}
        {ss !== null && <HorizonDot x={xFor(ss)} color="var(--accent-gold)" drop />}
        {mr !== null && <HorizonDot x={xFor(mr)} color="var(--accent-cool)" />}
        {ms !== null && <HorizonDot x={xFor(ms)} color="var(--accent-cool)" />}

        {/* Live sun position */}
        {sunNow && (
          <g>
            <circle cx={sunNow.x} cy={sunNow.y} r="26" fill="url(#sunGlow)" opacity="0.55" />
            <circle cx={sunNow.x} cy={sunNow.y} r="11" fill="url(#sunCore)" />
          </g>
        )}

        {/* Hour axis labels */}
        {HOURS.map((h) => (
          <text
            key={`t-${h}`}
            x={xFor(h * 60)} y={HORIZON + 22}
            textAnchor="middle"
            fontSize="13"
            fill="var(--text-tertiary)"
            fontFamily="var(--font-data)"
          >
            {hourLabel(h)}
          </text>
        ))}
      </svg>

      {/* HTML overlay — crisp icons + bookish numerals + accurate moon glyph */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Central current moon phase */}
        {moonIllumination !== undefined && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: '42%', top: `${topPct(HORIZON)}%` }}
          >
            <MoonPhase illumination={moonIllumination} waxing={moonWaxing ?? true} size={42} />
          </div>
        )}

        {sr !== null && sunrise && <TimeLabel m={sr} time={sunrise} icon={Sunrise} color="var(--accent-gold)" row={0} />}
        {ss !== null && sunset && <TimeLabel m={ss} time={sunset} icon={Sunset} color="var(--accent-warm-soft)" row={0} />}
        {mr !== null && moonrise && <MoonTimeLabel m={mr} time={moonrise} dir="up" />}
        {ms !== null && moonset && <MoonTimeLabel m={ms} time={moonset} dir="down" />}
      </div>
    </div>
  );
};

const HorizonDot = ({ x, color, drop }: { x: number; color: string; drop?: boolean }) => (
  <g>
    {drop && (
      <line x1={x} y1={HORIZON} x2={x} y2={HORIZON + 34} stroke={color} strokeWidth="1.5" strokeDasharray="2 4" opacity="0.7" />
    )}
    <circle cx={x} cy={HORIZON} r="7" fill={color} stroke="var(--canvas)" strokeWidth="2" />
  </g>
);

const MoonTimeLabel = ({ m, time, dir }: { m: number; time: string; dir: 'up' | 'down' }) => {
  const Arrow = dir === 'up' ? ArrowUp : ArrowDown;
  return (
    <div
      className="absolute -translate-x-1/2 flex items-center gap-1 whitespace-nowrap"
      style={{ left: `${leftPct(m)}%`, top: `${topPct(HORIZON + 78)}%` }}
    >
      <MoonIcon size={13} style={{ color: 'var(--accent-cool)' }} />
      <Arrow size={11} style={{ color: 'var(--accent-cool)' }} />
      <span className="font-display text-sm font-semibold" style={{ color: 'var(--accent-cool)' }}>{time}</span>
    </div>
  );
};
