import { useState } from 'react';
import { usePanchang } from '../hooks/useAstrology';
import { PageShell } from '../components/ui/PageShell';
import { QueryBoundary } from '../components/ui/QueryBoundary';
import { SkeletonCardGrid, Skeleton } from '../components/ui/Skeleton';
import { Clock, Sun, Moon, Star, MapPin, Calendar, AlertTriangle, CheckCircle, Compass, Zap, BookOpen, ArrowRight, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { addDays } from 'date-fns';
import type { ComprehensivePanchangData } from '../types/astrology';
import { cn } from '../lib/utils';

const Panel = ({ children, className, title, icon: Icon, defaultOpen = true, collapsible = true }: {
  children: React.ReactNode; className?: string;
  title?: string;
  icon?: React.ComponentType<{ className?: string; size?: number }>;
  defaultOpen?: boolean; collapsible?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <section
      className={cn('rounded-lg border overflow-hidden', className)}
      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
    >
      {title && (
        collapsible ? (
          <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between p-3.5 hover:bg-[var(--bg-subtle)] transition-colors">
            <div className="flex items-center gap-3">
              {Icon && <Icon className="text-[var(--accent-gold)]" size={16} />}
              <h3 className="font-display text-sm tracking-tight text-[var(--text-primary)]">{title}</h3>
            </div>
            {isOpen ? <ChevronUp size={16} className="text-[var(--text-secondary)]" /> : <ChevronDown size={16} className="text-[var(--text-secondary)]" />}
          </button>
        ) : (
          <header className="flex items-center gap-3 p-3.5 border-b border-[var(--border-default)]">
            {Icon && <Icon className="text-[var(--accent-gold)]" size={16} />}
            <h3 className="font-display text-sm tracking-tight text-[var(--text-primary)]">{title}</h3>
          </header>
        )
      )}
      <AnimatePresence>
        {(isOpen || !collapsible) && (
          <motion.div
            initial={collapsible ? { height: 0, opacity: 0 } : false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={collapsible ? { height: 0, opacity: 0 } : undefined}
            className={cn('px-4 pb-4', !collapsible && 'pt-0')}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

const Stat = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
  <div className="flex flex-col items-center text-center p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-widest mb-1">{label}</span>
    <span className="font-display text-base text-[var(--accent-warm)] tracking-tight leading-tight">{value}</span>
    {sub && <span className="text-xs text-[var(--text-secondary)] mt-0.5">{sub}</span>}
  </div>
);

const TimeBadge = ({ label, time }: { label: string; time: string }) => (
  <div className="flex flex-col items-center p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mb-1">{label}</span>
    <span className="text-[var(--text-primary)] font-data text-sm">{time}</span>
  </div>
);

const MuhurtaBadge = ({ name, start, end, variant = 'default' }: { name: string; start: string; end: string; variant?: 'default' | 'good' | 'bad' }) => {
  const map = {
    default: { color: 'var(--accent-gold)', bg: 'color-mix(in srgb, var(--accent-gold) 8%, transparent)', border: 'color-mix(in srgb, var(--accent-gold) 25%, transparent)' },
    good:    { color: 'var(--status-good)', bg: 'color-mix(in srgb, var(--status-good) 8%, transparent)', border: 'color-mix(in srgb, var(--status-good) 25%, transparent)' },
    bad:     { color: 'var(--status-bad)',  bg: 'color-mix(in srgb, var(--status-bad) 8%, transparent)',  border: 'color-mix(in srgb, var(--status-bad) 25%, transparent)' },
  };
  const c = map[variant];
  return (
    <div className="flex flex-col p-2 rounded-md border" style={{ backgroundColor: c.bg, borderColor: c.border, color: c.color }}>
      <span className="text-[11px] font-medium tracking-wide uppercase">{name}</span>
      <span className="text-sm font-data opacity-80">{start} — {end}</span>
    </div>
  );
};

const PlanetRow = ({ planet, rashi, degree, isRetrograde, dignity }: { planet: string; rashi: string; degree: string; isRetrograde: boolean; dignity: string }) => {
  const dignityColor = dignity === 'exalted' ? 'var(--status-good)' : dignity === 'debilitated' ? 'var(--status-bad)' : dignity === 'own' ? 'var(--accent-cool)' : 'var(--text-secondary)';
  return (
    <div className="flex items-center justify-between py-2 border-b border-[var(--border-hairline)] last:border-0">
      <div className="flex items-center gap-3">
        <span className="text-[var(--text-primary)] font-display text-sm w-20">{planet}</span>
        {isRetrograde && (
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-bold"
            style={{
              color: 'var(--status-bad)',
              backgroundColor: 'color-mix(in srgb, var(--status-bad) 12%, transparent)',
            }}
          >
            R
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs">
        <span className="text-[var(--text-secondary)] font-data">{rashi}</span>
        <span className="text-[var(--text-secondary)] font-data">{degree}</span>
        <span className="font-bold uppercase tracking-wider" style={{ color: dignityColor }}>{dignity}</span>
      </div>
    </div>
  );
};

const ChoghadiyaRow = ({ interval }: { interval: { name: string; startTime: string; endTime: string; rating: 'good' | 'bad' | 'neutral' } }) => {
  const map = {
    good:    { color: 'var(--status-good)', bg: 'color-mix(in srgb, var(--status-good) 8%, transparent)', border: 'color-mix(in srgb, var(--status-good) 25%, transparent)' },
    bad:     { color: 'var(--status-bad)',  bg: 'color-mix(in srgb, var(--status-bad) 8%, transparent)',  border: 'color-mix(in srgb, var(--status-bad) 25%, transparent)' },
    neutral: { color: 'var(--status-warn)', bg: 'color-mix(in srgb, var(--status-warn) 8%, transparent)', border: 'color-mix(in srgb, var(--status-warn) 25%, transparent)' },
  };
  const c = map[interval.rating];
  return (
    <div className="flex items-center justify-between p-2 rounded-md border" style={{ backgroundColor: c.bg, borderColor: c.border, color: c.color }}>
      <span className="text-xs font-medium tracking-wide">{interval.name}</span>
      <span className="text-sm font-data opacity-80">{interval.startTime} — {interval.endTime}</span>
    </div>
  );
};

const PanchangContent = ({ p }: { p: ComprehensivePanchangData }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat label="Tithi"     value={p.core.tithi.name}     sub={p.core.tithi.paksha} />
      <Stat label="Nakshatra" value={p.core.nakshatra.name} sub={`Pada ${p.core.nakshatra.pada}`} />
      <Stat label="Yoga"      value={p.core.yoga.name} />
      <Stat label="Karana"    value={p.core.karana.name} />
    </div>

    <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="flex items-center gap-3 p-3 rounded-md bg-[var(--bg-card)] border border-[var(--border-default)]">
        <Calendar className="text-[var(--accent-gold)]" size={16} />
        <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Vara</div><div className="text-sm text-[var(--text-primary)]">{p.core.varaName}</div></div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-md bg-[var(--bg-card)] border border-[var(--border-default)]">
        <BookOpen className="text-[var(--accent-gold)]" size={16} />
        <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Masa</div><div className="text-sm text-[var(--text-primary)]">{p.core.masa.name}{p.core.masa.isAdhika ? ' (Adhika)' : ''}</div></div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-md bg-[var(--bg-card)] border border-[var(--border-default)]">
        <Star className="text-[var(--accent-gold)]" size={16} />
        <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Ritu</div><div className="text-sm text-[var(--text-primary)]">{p.core.ritu}</div></div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-md bg-[var(--bg-card)] border border-[var(--border-default)]">
        <MapPin className="text-[var(--accent-gold)]" size={16} />
        <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Ayana</div><div className="text-sm text-[var(--text-primary)]">{p.core.ayana}</div></div>
      </div>
    </div>

    <div className="md:col-span-2 flex flex-wrap gap-6 p-3.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-default)]">
      <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Vikram Samvat</div><div className="text-[var(--text-primary)] font-data">{p.core.samvat.vikram}</div></div>
      <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Shaka Samvat</div><div className="text-[var(--text-primary)] font-data">{p.core.samvat.shaka}</div></div>
      <div><div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Samvatsara</div><div className="text-[var(--text-primary)] font-data">{p.core.samvat.samvatsara}</div></div>
    </div>

    <Panel title="Solar & Lunar Times" icon={Clock}>
      <div className="grid grid-cols-2 gap-3">
        <TimeBadge label="Sunrise" time={p.times.sunrise} />
        <TimeBadge label="Sunset" time={p.times.sunset} />
        <TimeBadge label="Moonrise" time={p.times.moonrise} />
        <TimeBadge label="Moonset" time={p.times.moonset} />
      </div>
    </Panel>

    <Panel title="Muhurtas" icon={Sun}>
      <div className="space-y-2">
        {p.muhurtas.abhijit && <MuhurtaBadge name="Abhijit Muhurta" start={p.muhurtas.abhijit.start} end={p.muhurtas.abhijit.end} variant="good" />}
        {p.muhurtas.brahma && <MuhurtaBadge name="Brahma Muhurta" start={p.muhurtas.brahma.start} end={p.muhurtas.brahma.end} variant="good" />}
        {p.muhurtas.govardhan && <MuhurtaBadge name="Govardhan Muhurta" start={p.muhurtas.govardhan.start} end={p.muhurtas.govardhan.end} variant="good" />}
        {p.muhurtas.durMuhurta?.map((d, i) => <MuhurtaBadge key={i} name={d.name} start={d.start} end={d.end} variant="bad" />)}
        {!p.muhurtas.abhijit && !p.muhurtas.brahma && !p.muhurtas.govardhan && !p.muhurtas.durMuhurta && (
          <p className="text-[var(--text-secondary)] text-sm text-center py-3">No muhurtas available</p>
        )}
      </div>
    </Panel>

    <Panel title="Inauspicious Times" icon={AlertTriangle}>
      <div className="space-y-2">
        {p.inauspicious.rahuKalam && <MuhurtaBadge name="Rahu Kalam" start={p.inauspicious.rahuKalam.start} end={p.inauspicious.rahuKalam.end} variant="bad" />}
        {p.inauspicious.yamagandaKalam && <MuhurtaBadge name="Yamaganda Kalam" start={p.inauspicious.yamagandaKalam.start} end={p.inauspicious.yamagandaKalam.end} variant="bad" />}
        {p.inauspicious.gulikaKalam && <MuhurtaBadge name="Gulika Kalam" start={p.inauspicious.gulikaKalam.start} end={p.inauspicious.gulikaKalam.end} variant="bad" />}
        {p.inauspicious.varjyam.map((v, i) => <MuhurtaBadge key={i} name={v.name} start={v.start} end={v.end} variant="bad" />)}
        {p.inauspicious.varjyam.length === 0 && !p.inauspicious.rahuKalam && !p.inauspicious.yamagandaKalam && !p.inauspicious.gulikaKalam && (
          <p className="text-[var(--text-secondary)] text-sm text-center py-3">No inauspicious periods</p>
        )}
      </div>
    </Panel>

    <Panel title="Auspicious Times" icon={CheckCircle}>
      <div className="space-y-2">
        {p.auspicious.amritKalam.map((a, i) => <MuhurtaBadge key={i} name={a.name} start={a.start} end={a.end} variant="good" />)}
        {p.auspicious.amritKalam.length === 0 && (
          <p className="text-[var(--text-secondary)] text-sm text-center py-3">No Amrit Kalam today</p>
        )}
      </div>
    </Panel>

    <Panel title="Disha Shoola" icon={Compass}>
      <div className="space-y-2">
        <div className="flex justify-between items-center p-2.5 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--status-bad) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--status-bad) 25%, transparent)' }}>
          <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--status-bad)' }}>Inauspicious</span>
          <span className="font-display font-bold" style={{ color: 'var(--status-bad)' }}>{p.dishaShoola.inauspiciousDirection}</span>
        </div>
        <div className="flex justify-between items-center p-2.5 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--status-good) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--status-good) 25%, transparent)' }}>
          <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--status-good)' }}>Safe</span>
          <span className="font-display font-bold" style={{ color: 'var(--status-good)' }}>{p.dishaShoola.safeDirections.join(', ')}</span>
        </div>
      </div>
    </Panel>

    <Panel title="Hora & Panchak" icon={Zap}>
      <div className="space-y-2">
        <div className="flex justify-between items-center p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          <span className="text-xs text-[var(--text-secondary)] uppercase tracking-wider">Current Hora</span>
          <span className="text-[var(--accent-gold)] font-bold">{p.currentHora}</span>
        </div>
        <div
          className="p-2.5 rounded-md border"
          style={{
            backgroundColor: p.panchak.isPanchak ? 'color-mix(in srgb, var(--status-bad) 6%, transparent)' : 'color-mix(in srgb, var(--status-good) 6%, transparent)',
            borderColor: p.panchak.isPanchak ? 'color-mix(in srgb, var(--status-bad) 25%, transparent)' : 'color-mix(in srgb, var(--status-good) 25%, transparent)',
          }}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs uppercase tracking-wider" style={{ color: p.panchak.isPanchak ? 'var(--status-bad)' : 'var(--status-good)' }}>{p.panchak.isPanchak ? 'Panchak Active' : 'No Panchak'}</span>
            {p.panchak.isPanchak ? <AlertTriangle size={12} style={{ color: 'var(--status-bad)' }} /> : <CheckCircle size={12} style={{ color: 'var(--status-good)' }} />}
          </div>
          {p.panchak.isPanchak && <p className="text-xs text-[var(--text-secondary)]">{p.panchak.description}</p>}
        </div>
      </div>
    </Panel>

    <Panel title="Special Yogas" icon={Star}>
      <div className="space-y-2">
        {p.specialYogas.map((sy, i) => (
          <div
            key={i}
            className="p-2.5 rounded-md border"
            style={{
              backgroundColor: sy.isAuspicious ? 'color-mix(in srgb, var(--status-good) 6%, transparent)' : 'color-mix(in srgb, var(--status-warn) 8%, transparent)',
              borderColor: sy.isAuspicious ? 'color-mix(in srgb, var(--status-good) 25%, transparent)' : 'color-mix(in srgb, var(--status-warn) 25%, transparent)',
            }}
          >
            <div className="flex items-center gap-2 mb-0.5">
              {sy.isAuspicious ? <CheckCircle size={12} style={{ color: 'var(--status-good)' }} /> : <AlertTriangle size={12} style={{ color: 'var(--status-warn)' }} />}
              <span className="font-medium text-sm text-[var(--text-primary)]">{sy.name}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{sy.description}</p>
          </div>
        ))}
        {p.specialYogas.length === 0 && (
          <p className="text-[var(--text-secondary)] text-sm text-center py-3">No special yogas today</p>
        )}
      </div>
    </Panel>

    <Panel title="Moon & Sun" icon={Moon}>
      <div className="space-y-2">
        <Row label="Moon Rashi" value={p.moonRashi.name} />
        <Row label="Sun Rashi"  value={p.sunRashi.name} />
        <Row label="Sun Nakshatra" value={`${p.sunNakshatra.name} (Pada ${p.sunNakshatra.pada})`} />
      </div>
    </Panel>

    <Panel title="Planetary Positions" icon={Star} defaultOpen={false}>
      <div className="space-y-1">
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
      <div className="space-y-3">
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
          <div key={i} className="flex justify-between items-center py-1.5 border-b border-[var(--border-hairline)] last:border-0">
            <span className="text-[var(--text-primary)] text-sm">{t.name}</span>
            <span className="text-[var(--text-secondary)] text-sm font-data">{t.startTime} — {t.endTime}</span>
          </div>
        ))}
        {p.tithiTransitions.length === 0 && <p className="text-[var(--text-secondary)] text-sm text-center py-3">No transitions</p>}
      </div>
    </Panel>

    <Panel title="Festivals" icon={Star} defaultOpen={false}>
      <div className="space-y-2">
        {p.festivals.map((f, i) => (
          <div key={i} className="p-2.5 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--accent-gold) 6%, transparent)', borderColor: 'color-mix(in srgb, var(--accent-gold) 25%, transparent)' }}>
            <span className="text-[var(--accent-gold)] font-medium text-sm">{f.name}</span>
            {f.description && <p className="text-xs text-[var(--text-secondary)] mt-1">{f.description}</p>}
            {f.isFastingDay && <span className="text-[10px] mt-1 inline-block px-1.5 py-0.5 rounded" style={{ color: 'var(--accent-warm)', backgroundColor: 'color-mix(in srgb, var(--accent-warm) 12%, transparent)' }}>Fasting Day</span>}
          </div>
        ))}
        {p.festivals.length === 0 && <p className="text-[var(--text-secondary)] text-sm text-center py-3">No festivals today</p>}
      </div>
    </Panel>
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
    <span className="text-xs text-[var(--text-secondary)] uppercase tracking-wider">{label}</span>
    <span className="font-display text-[var(--text-primary)] font-medium">{value}</span>
  </div>
);

const formatDateInput = (d: Date) => d.toISOString().split('T')[0];

export const PanchangPage = () => {
  const [date, setDate] = useState<Date>(new Date());
  const query = usePanchang(date);

  const navBtn = 'p-2 rounded-full border bg-[var(--bg-card)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[color-mix(in_srgb,var(--accent-gold)_40%,transparent)] transition-colors';

  return (
    <PageShell
      title="Panchang"
      subtitle={date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      maxWidth="6xl"
      rightSlot={
        <div className="flex items-center gap-2">
          <button onClick={() => setDate((d) => addDays(d, -1))} className={navBtn} aria-label="Previous day">
            <ChevronLeft size={16} />
          </button>
          <input
            type="date"
            value={formatDateInput(date)}
            onChange={(e) => setDate(e.target.value ? new Date(e.target.value) : new Date())}
            className="bg-[var(--bg-card)] border border-[var(--border-default)] rounded-md px-3 py-1.5 text-sm font-data text-[var(--text-primary)] focus:border-[color-mix(in_srgb,var(--accent-gold)_50%,transparent)] focus:outline-none"
          />
          <button onClick={() => setDate((d) => addDays(d, 1))} className={navBtn} aria-label="Next day">
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setDate(new Date())}
            className="px-3 py-1.5 rounded-md bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_35%,transparent)] text-[var(--accent-gold)] text-xs font-display tracking-widest uppercase hover:bg-[color-mix(in_srgb,var(--accent-gold)_25%,transparent)] transition-colors"
          >
            Today
          </button>
        </div>
      }
    >
      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        data={query.data}
        loadingFallback={
          <div className="space-y-4">
            <Skeleton variant="line" className="h-8 w-64" />
            <SkeletonCardGrid count={4} />
            <SkeletonCardGrid count={6} />
          </div>
        }
        onRetry={() => query.refetch()}
      >
        {(p) => (
          <>
            <PanchangContent p={p} />
            <p className="text-[10px] text-[var(--text-tertiary)] tracking-widest uppercase opacity-70 text-center mt-6">
              Source: {p.provider}
            </p>
          </>
        )}
      </QueryBoundary>
    </PageShell>
  );
};

export default PanchangPage;
