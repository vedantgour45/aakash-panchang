import { useState } from 'react';
import { usePanchang } from '../hooks/useAstrology';
import { PageShell } from '../components/ui/PageShell';
import { QueryBoundary } from '../components/ui/QueryBoundary';
import { SkeletonCardGrid, Skeleton } from '../components/ui/Skeleton';
import {
  Clock, Sun, Moon, Star, MapPin, Calendar, AlertTriangle, CheckCircle,
  Compass, Zap, BookOpen, ArrowRight, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { addDays } from 'date-fns';
import type { ComprehensivePanchangData } from '../types/astrology';
import { cn } from '../lib/utils';
import { SunMoonTimeline } from '../components/ui/SunMoonTimeline';
import { WeatherCard } from '../components/ui/WeatherCard';
import { tithiToMoon } from '../lib/moonPhase';

type IconType = React.ComponentType<{ className?: string; size?: number }>;

const Panel = ({ children, className, title, icon: Icon, defaultOpen = true, collapsible = true, dense = false }: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  icon?: IconType;
  defaultOpen?: boolean;
  collapsible?: boolean;
  dense?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <section
      className={cn('rounded-xl border overflow-hidden', className)}
      style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
    >
      {title && (
        collapsible ? (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              'w-full flex items-center justify-between hover:bg-[var(--bg-subtle)] transition-colors',
              dense ? 'px-3 py-2' : 'px-4 py-3',
            )}
          >
            <div className="flex items-center gap-2">
              {Icon && <Icon className="text-[var(--accent-gold)]" size={14} />}
              <h3 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--text-primary)]">{title}</h3>
            </div>
            {isOpen ? <ChevronUp size={14} className="text-[var(--text-tertiary)]" /> : <ChevronDown size={14} className="text-[var(--text-tertiary)]" />}
          </button>
        ) : (
          <header className={cn('flex items-center gap-2 border-b border-[var(--border-default)]', dense ? 'px-3 py-2' : 'px-4 py-3')}>
            {Icon && <Icon className="text-[var(--accent-gold)]" size={14} />}
            <h3 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--text-primary)]">{title}</h3>
          </header>
        )
      )}
      <AnimatePresence initial={false}>
        {(isOpen || !collapsible) && (
          <motion.div
            initial={collapsible ? { height: 0, opacity: 0 } : false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={collapsible ? { height: 0, opacity: 0 } : undefined}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(dense ? 'px-3 pb-3' : 'px-4 pb-4', !collapsible && 'pt-0')}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

const Stat = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
  <div
    className="flex flex-col items-start p-3 rounded-lg border"
    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border-hairline)' }}
  >
    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-[0.18em] mb-1">{label}</span>
    <span className="font-display text-base text-[var(--accent-warm)] tracking-tight leading-tight truncate w-full">{value}</span>
    {sub && <span className="text-xs text-[var(--text-secondary)] mt-0.5 truncate w-full">{sub}</span>}
  </div>
);

const TimeBadge = ({ label, time, icon: Icon }: { label: string; time: string; icon?: IconType }) => (
  <div
    className="flex items-center gap-2 p-2.5 rounded-lg border"
    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border-hairline)' }}
  >
    {Icon && <Icon className="text-[var(--accent-gold)]" size={12} />}
    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">{label}</span>
    <span className="ml-auto text-[var(--text-primary)] font-data text-xs">{time}</span>
  </div>
);

type MuhurtaVariant = 'default' | 'good' | 'bad';
const variantColors = (variant: MuhurtaVariant) => {
  const map: Record<MuhurtaVariant, { color: string; bg: string; border: string }> = {
    default: { color: 'var(--accent-gold)', bg: 'color-mix(in srgb, var(--accent-gold) 8%, transparent)', border: 'color-mix(in srgb, var(--accent-gold) 25%, transparent)' },
    good:    { color: 'var(--status-good)', bg: 'color-mix(in srgb, var(--status-good) 8%, transparent)', border: 'color-mix(in srgb, var(--status-good) 25%, transparent)' },
    bad:     { color: 'var(--status-bad)',  bg: 'color-mix(in srgb, var(--status-bad) 8%, transparent)',  border: 'color-mix(in srgb, var(--status-bad) 25%, transparent)' },
  };
  return map[variant];
};

const MuhurtaBadge = ({ name, start, end, variant = 'default' }: { name: string; start: string; end: string; variant?: MuhurtaVariant }) => {
  const c = variantColors(variant);
  return (
    <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg border"
         style={{ backgroundColor: c.bg, borderColor: c.border, color: c.color }}>
      <span className="text-[11px] font-medium tracking-wide uppercase truncate">{name}</span>
      <span className="text-xs font-data opacity-80 shrink-0">{start} — {end}</span>
    </div>
  );
};

const PlanetRow = ({ planet, rashi, degree, isRetrograde, dignity }: { planet: string; rashi: string; degree: string; isRetrograde: boolean; dignity: string }) => {
  const dignityColor =
    dignity === 'exalted'     ? 'var(--status-good)' :
    dignity === 'debilitated' ? 'var(--status-bad)'  :
    dignity === 'own'         ? 'var(--accent-cool)' :
                                'var(--text-secondary)';
  return (
    <div className="flex items-center justify-between py-2 border-b border-[var(--border-hairline)] last:border-0">
      <div className="flex items-center gap-2">
        <span className="text-[var(--text-primary)] font-display text-xs w-16">{planet}</span>
        {isRetrograde && (
          <span
            className="text-[9px] px-1.5 py-0.5 rounded-full font-bold leading-none"
            style={{ color: 'var(--status-bad)', backgroundColor: 'color-mix(in srgb, var(--status-bad) 12%, transparent)' }}
          >R</span>
        )}
      </div>
      <div className="flex items-center gap-2 text-[11px]">
        <span className="text-[var(--text-secondary)] font-data">{rashi}</span>
        <span className="text-[var(--text-secondary)] font-data">{degree}</span>
        <span className="font-bold uppercase tracking-wider text-[9px]" style={{ color: dignityColor }}>{dignity}</span>
      </div>
    </div>
  );
};

const ChoghadiyaRow = ({ interval }: { interval: { name: string; startTime: string; endTime: string; rating: 'good' | 'bad' | 'neutral' } }) => {
  const r: MuhurtaVariant = interval.rating === 'good' ? 'good' : interval.rating === 'bad' ? 'bad' : 'default';
  const c = variantColors(r);
  return (
    <div className="flex items-center justify-between p-2 rounded-md border text-xs" style={{ backgroundColor: c.bg, borderColor: c.border, color: c.color }}>
      <span className="font-medium tracking-wide">{interval.name}</span>
      <span className="font-data opacity-80">{interval.startTime} — {interval.endTime}</span>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center p-2 rounded-md bg-[var(--surface-2)] border border-[var(--border-hairline)] text-xs">
    <span className="text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">{label}</span>
    <span className="font-display text-[var(--text-primary)] font-medium truncate ml-2">{value}</span>
  </div>
);

const PanchangContent = ({ p, isToday }: { p: ComprehensivePanchangData; isToday: boolean }) => (
  <div className="space-y-4">
    {/* HERO — five-up core overview, no scroll needed */}
    <section
      className="rounded-xl border p-4 md:p-5"
      style={{
        background:
          'linear-gradient(135deg, color-mix(in srgb, var(--accent-gold) 8%, var(--surface-1)) 0%, var(--surface-1) 60%)',
        borderColor: 'color-mix(in srgb, var(--accent-gold) 30%, var(--border-default))',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <span className="eyebrow flex items-center gap-1.5 mb-3"><Sparkles size={10} /> Today's Reading</span>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <Stat label="Tithi"     value={p.core.tithi.name}     sub={p.core.tithi.paksha} />
        <Stat label="Nakshatra" value={p.core.nakshatra.name} sub={`Pada ${p.core.nakshatra.pada}`} />
        <Stat label="Yoga"      value={p.core.yoga.name} />
        <Stat label="Karana"    value={p.core.karana.name} />
      </div>
    </section>

    {/* Sun & Moon timeline + local weather */}
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div
        className="lg:col-span-2 rounded-xl border p-4 md:p-5"
        style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
      >
        <span className="eyebrow flex items-center gap-1.5 mb-2"><Clock size={10} /> Sun &amp; Moon Timeline</span>
        <SunMoonTimeline
          sunrise={p.times.sunrise}
          sunset={p.times.sunset}
          moonrise={p.times.moonrise}
          moonset={p.times.moonset}
          showNow={isToday}
          moonIllumination={tithiToMoon(p.core.tithi.name, p.core.tithi.paksha).illumination}
          moonWaxing={tithiToMoon(p.core.tithi.name, p.core.tithi.paksha).waxing}
        />
      </div>
      <WeatherCard showForecast />
    </section>

    {/* Compact context strip */}
    <section className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
      <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
        <Calendar className="text-[var(--accent-gold)] shrink-0" size={14} />
        <div className="min-w-0">
          <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Vara</div>
          <div className="text-xs text-[var(--text-primary)] truncate">{p.core.varaName}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
        <BookOpen className="text-[var(--accent-gold)] shrink-0" size={14} />
        <div className="min-w-0">
          <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Masa</div>
          <div className="text-xs text-[var(--text-primary)] truncate">{p.core.masa.name}{p.core.masa.isAdhika ? ' (Adhika)' : ''}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
        <Star className="text-[var(--accent-gold)] shrink-0" size={14} />
        <div className="min-w-0">
          <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Ritu</div>
          <div className="text-xs text-[var(--text-primary)] truncate">{p.core.ritu}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
        <MapPin className="text-[var(--accent-gold)] shrink-0" size={14} />
        <div className="min-w-0">
          <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Ayana</div>
          <div className="text-xs text-[var(--text-primary)] truncate">{p.core.ayana}</div>
        </div>
      </div>
    </section>

    {/* Three-column dense grid — fits above the fold on 1280×800 */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      <Panel title="Sun & Moon Times" icon={Clock} dense>
        <div className="grid grid-cols-2 gap-1.5">
          <TimeBadge label="Sunrise"  time={p.times.sunrise}  icon={Sun} />
          <TimeBadge label="Sunset"   time={p.times.sunset}   icon={Sun} />
          <TimeBadge label="Moonrise" time={p.times.moonrise} icon={Moon} />
          <TimeBadge label="Moonset"  time={p.times.moonset}  icon={Moon} />
        </div>
      </Panel>

      <Panel title="Auspicious" icon={CheckCircle} dense>
        <div className="space-y-1.5">
          {p.muhurtas.abhijit   && <MuhurtaBadge name="Abhijit"   start={p.muhurtas.abhijit.start}   end={p.muhurtas.abhijit.end}   variant="good" />}
          {p.muhurtas.brahma    && <MuhurtaBadge name="Brahma"    start={p.muhurtas.brahma.start}    end={p.muhurtas.brahma.end}    variant="good" />}
          {p.muhurtas.govardhan && <MuhurtaBadge name="Govardhan" start={p.muhurtas.govardhan.start} end={p.muhurtas.govardhan.end} variant="good" />}
          {p.auspicious.amritKalam.map((a, i) => <MuhurtaBadge key={i} name={a.name} start={a.start} end={a.end} variant="good" />)}
          {!p.muhurtas.abhijit && !p.muhurtas.brahma && !p.muhurtas.govardhan && p.auspicious.amritKalam.length === 0 && (
            <p className="text-[var(--text-tertiary)] text-xs text-center py-2">No auspicious windows</p>
          )}
        </div>
      </Panel>

      <Panel title="Inauspicious" icon={AlertTriangle} dense>
        <div className="space-y-1.5">
          {p.inauspicious.rahuKalam      && <MuhurtaBadge name="Rahu Kalam"      start={p.inauspicious.rahuKalam.start}      end={p.inauspicious.rahuKalam.end}      variant="bad" />}
          {p.inauspicious.yamagandaKalam && <MuhurtaBadge name="Yamaganda Kalam" start={p.inauspicious.yamagandaKalam.start} end={p.inauspicious.yamagandaKalam.end} variant="bad" />}
          {p.inauspicious.gulikaKalam    && <MuhurtaBadge name="Gulika Kalam"    start={p.inauspicious.gulikaKalam.start}    end={p.inauspicious.gulikaKalam.end}    variant="bad" />}
          {p.muhurtas.durMuhurta?.map((d, i) => <MuhurtaBadge key={`d-${i}`} name={d.name} start={d.start} end={d.end} variant="bad" />)}
          {p.inauspicious.varjyam.map((v, i) => <MuhurtaBadge key={`v-${i}`} name={v.name} start={v.start} end={v.end} variant="bad" />)}
          {!p.inauspicious.rahuKalam && !p.inauspicious.yamagandaKalam && !p.inauspicious.gulikaKalam && p.inauspicious.varjyam.length === 0 && !p.muhurtas.durMuhurta?.length && (
            <p className="text-[var(--text-tertiary)] text-xs text-center py-2">No inauspicious windows</p>
          )}
        </div>
      </Panel>

      <Panel title="Disha Shoola" icon={Compass} dense>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center p-2 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--status-bad) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--status-bad) 25%, transparent)' }}>
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--status-bad)' }}>Avoid</span>
            <span className="font-display font-bold text-xs" style={{ color: 'var(--status-bad)' }}>{p.dishaShoola.inauspiciousDirection}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--status-good) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--status-good) 25%, transparent)' }}>
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--status-good)' }}>Safe</span>
            <span className="font-display font-bold text-xs" style={{ color: 'var(--status-good)' }}>{p.dishaShoola.safeDirections.join(', ')}</span>
          </div>
        </div>
      </Panel>

      <Panel title="Hora & Panchak" icon={Zap} dense>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center p-2 rounded-md bg-[var(--surface-2)] border border-[var(--border-hairline)] text-xs">
            <span className="text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">Hora</span>
            <span className="text-[var(--accent-gold)] font-bold">{p.currentHora}</span>
          </div>
          <div className="p-2 rounded-md border text-xs"
               style={{
                 backgroundColor: p.panchak.isPanchak ? 'color-mix(in srgb, var(--status-bad) 6%, transparent)' : 'color-mix(in srgb, var(--status-good) 6%, transparent)',
                 borderColor:     p.panchak.isPanchak ? 'color-mix(in srgb, var(--status-bad) 25%, transparent)' : 'color-mix(in srgb, var(--status-good) 25%, transparent)',
               }}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase tracking-wider" style={{ color: p.panchak.isPanchak ? 'var(--status-bad)' : 'var(--status-good)' }}>{p.panchak.isPanchak ? 'Panchak Active' : 'No Panchak'}</span>
              {p.panchak.isPanchak
                ? <AlertTriangle size={11} style={{ color: 'var(--status-bad)' }} />
                : <CheckCircle  size={11} style={{ color: 'var(--status-good)' }} />}
            </div>
            {p.panchak.isPanchak && <p className="text-[10px] text-[var(--text-secondary)]">{p.panchak.description}</p>}
          </div>
        </div>
      </Panel>

      <Panel title="Moon & Sun" icon={Moon} dense>
        <div className="space-y-1.5">
          <Row label="Moon"  value={p.moonRashi.name} />
          <Row label="Sun"   value={p.sunRashi.name} />
          <Row label="Sun-N" value={`${p.sunNakshatra.name} (P${p.sunNakshatra.pada})`} />
        </div>
      </Panel>

      {/* Samvat — small card */}
      <Panel title="Samvat" icon={BookOpen} dense>
        <div className="space-y-1.5">
          <Row label="Vikram"     value={String(p.core.samvat.vikram)} />
          <Row label="Shaka"      value={String(p.core.samvat.shaka)} />
          <Row label="Samvatsara" value={p.core.samvat.samvatsara} />
        </div>
      </Panel>

      <Panel title="Special Yogas" icon={Star} dense defaultOpen={false}>
        <div className="space-y-1.5">
          {p.specialYogas.map((sy, i) => (
            <div
              key={i}
              className="p-2 rounded-md border text-xs"
              style={{
                backgroundColor: sy.isAuspicious ? 'color-mix(in srgb, var(--status-good) 6%, transparent)' : 'color-mix(in srgb, var(--status-warn) 8%, transparent)',
                borderColor:     sy.isAuspicious ? 'color-mix(in srgb, var(--status-good) 25%, transparent)' : 'color-mix(in srgb, var(--status-warn) 25%, transparent)',
              }}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                {sy.isAuspicious
                  ? <CheckCircle size={11} style={{ color: 'var(--status-good)' }} />
                  : <AlertTriangle size={11} style={{ color: 'var(--status-warn)' }} />}
                <span className="font-medium text-xs text-[var(--text-primary)]">{sy.name}</span>
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] leading-snug">{sy.description}</p>
            </div>
          ))}
          {p.specialYogas.length === 0 && <p className="text-[var(--text-tertiary)] text-xs text-center py-2">None today</p>}
        </div>
      </Panel>

      <Panel title="Festivals" icon={Sparkles} dense defaultOpen={p.festivals.length > 0}>
        <div className="space-y-1.5">
          {p.festivals.map((f, i) => (
            <div key={i} className="p-2 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--accent-gold) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--accent-gold) 25%, transparent)' }}>
              <span className="text-[var(--accent-gold)] font-medium text-xs">{f.name}</span>
              {f.description && <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 leading-snug">{f.description}</p>}
              {f.isFastingDay && (
                <span className="text-[9px] mt-1 inline-block px-1.5 py-0.5 rounded-full" style={{ color: 'var(--accent-warm)', backgroundColor: 'color-mix(in srgb, var(--accent-warm) 12%, transparent)' }}>
                  Fasting
                </span>
              )}
            </div>
          ))}
          {p.festivals.length === 0 && <p className="text-[var(--text-tertiary)] text-xs text-center py-2">None today</p>}
        </div>
      </Panel>
    </div>

    {/* Collapsed extras */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <Panel title="Planetary Positions" icon={Star} defaultOpen={false}>
        <div className="space-y-0.5">
          {p.planetaryPositions.map((planet, i) => (
            <PlanetRow
              key={i}
              planet={planet.planet}
              rashi={planet.rashiName}
              degree={`${planet.degree.toFixed(2)}°`}
              isRetrograde={planet.isRetrograde}
              dignity={planet.dignity}
            />
          ))}
        </div>
      </Panel>

      <Panel title="Choghadiya" icon={Clock} defaultOpen={false}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-widest block mb-1.5">Day</span>
            <div className="space-y-1">{p.choghadiya.day.map((c, i) => <ChoghadiyaRow key={i} interval={c} />)}</div>
          </div>
          <div>
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-widest block mb-1.5">Night</span>
            <div className="space-y-1">{p.choghadiya.night.map((c, i) => <ChoghadiyaRow key={i} interval={c} />)}</div>
          </div>
        </div>
      </Panel>

      <Panel title="Tithi Transitions" icon={ArrowRight} defaultOpen={false}>
        <div className="space-y-1">
          {p.tithiTransitions.map((t, i) => (
            <div key={i} className="flex justify-between items-center py-1.5 border-b border-[var(--border-hairline)] last:border-0 text-xs">
              <span className="text-[var(--text-primary)]">{t.name}</span>
              <span className="text-[var(--text-secondary)] font-data">{t.startTime} — {t.endTime}</span>
            </div>
          ))}
          {p.tithiTransitions.length === 0 && <p className="text-[var(--text-tertiary)] text-xs text-center py-2">No transitions</p>}
        </div>
      </Panel>
    </div>
  </div>
);

const formatDateInput = (d: Date) => d.toISOString().split('T')[0];

export const PanchangPage = () => {
  const [date, setDate] = useState<Date>(new Date());
  const query = usePanchang(date);
  const isToday = date.toDateString() === new Date().toDateString();

  const navBtn = 'p-2 rounded-full border bg-[var(--surface-1)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[var(--border-strong)] transition-colors';

  return (
    <PageShell
      title="Panchang"
      eyebrow="Vedic almanac"
      subtitle={date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      maxWidth="7xl"
      rightSlot={
        <div className="flex items-center gap-2">
          <button onClick={() => setDate((d) => addDays(d, -1))} className={navBtn} aria-label="Previous day">
            <ChevronLeft size={16} />
          </button>
          <input
            type="date"
            value={formatDateInput(date)}
            onChange={(e) => setDate(e.target.value ? new Date(e.target.value) : new Date())}
            className="bg-[var(--surface-1)] border border-[var(--border-default)] rounded-lg px-3 py-1.5 text-sm font-data text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
          />
          <button onClick={() => setDate((d) => addDays(d, 1))} className={navBtn} aria-label="Next day">
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setDate(new Date())}
            className="px-3 py-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_35%,transparent)] text-[var(--accent-gold)] text-xs font-display tracking-widest uppercase hover:bg-[color-mix(in_srgb,var(--accent-gold)_25%,transparent)] transition-colors"
          >
            Today
          </button>
        </div>
      }
    >
      <div className="relative">
        <QueryBoundary
          isLoading={query.isLoading}
          isError={query.isError}
          data={query.data}
          loadingFallback={
            <div className="space-y-4">
              <Skeleton variant="card" className="h-32" />
              <SkeletonCardGrid count={4} />
              <SkeletonCardGrid count={6} />
            </div>
          }
          onRetry={() => query.refetch()}
        >
          {(p) => (
            <>
              <PanchangContent p={p} isToday={isToday} />
              <p className="text-[10px] text-[var(--text-tertiary)] tracking-widest uppercase opacity-70 text-center mt-6">
                Source: {p.provider}
              </p>
            </>
          )}
        </QueryBoundary>
      </div>
    </PageShell>
  );
};

export default PanchangPage;
