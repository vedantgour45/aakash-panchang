import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePanchang } from '../../hooks/useAstrology';
import { useSolarWind, useKpIndex } from '../../hooks/useSpaceWeather';
import { useGeoMagneticStorms, useNEOs } from '../../hooks/useNasa';
import { GlassPanel } from '../ui/GlassPanel';
import { Skeleton } from '../ui/Skeleton';
import { Calendar, X, Star, Sun, Moon, AlertTriangle, CheckCircle, Sparkles, Flame, Droplets, Wind, Activity } from 'lucide-react';
import { cn, getTypographyClass } from '../../lib/utils';

const TABS = [
  { id: 'festivals',    label: 'Festivals',    icon: Star },
  { id: 'core',         label: 'Core Panchang',icon: Sun },
  { id: 'muhurtas',     label: 'Muhurtas',     icon: Sparkles },
  { id: 'inauspicious', label: 'Inauspicious', icon: AlertTriangle },
  { id: 'solar',        label: 'Solar Weather',icon: Wind },
];

type EventType = 'festival' | 'core' | 'good' | 'bad';
interface Item { icon: typeof Star; label: string; title: string; description?: string; type: EventType }

export const TodayEvents = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('festivals');
  const { data: p, isLoading } = usePanchang();
  const { data: wind, isLoading: windLoading } = useSolarWind();
  const { data: kpList, isLoading: kpLoading } = useKpIndex();
  const { data: storms } = useGeoMagneticStorms();
  const { data: neos } = useNEOs();

  const latestKp = kpList?.[kpList.length - 1];
  const isSolarLoading = windLoading || kpLoading;

  const festivals: Item[] = useMemo(
    () => (p?.festivals || []).map((f) => ({
      icon: Star,
      label: 'Festival',
      title: f.name,
      description: f.description || '',
      type: 'festival',
    })),
    [p],
  );

  const core: Item[] = useMemo(() => {
    if (!p) return [];
    return [
      { icon: Moon,    label: 'Tithi',     title: p.core.tithi.name,     description: p.core.tithi.paksha,                                            type: 'core' },
      { icon: Star,    label: 'Nakshatra', title: p.core.nakshatra.name, description: `Pada ${p.core.nakshatra.pada} · Lord: ${p.core.nakshatra.lord}`, type: 'core' },
      { icon: Sun,     label: 'Yoga',      title: p.core.yoga.name,      description: '',                                                              type: 'core' },
      { icon: Flame,   label: 'Karana',    title: p.core.karana.name,    description: '',                                                              type: 'core' },
    ];
  }, [p]);

  const muhurtas: Item[] = useMemo(() => {
    if (!p) return [];
    const out: Item[] = [];
    if (p.muhurtas.abhijit)  out.push({ icon: Sparkles, label: 'Abhijit Muhurta',   title: `${p.muhurtas.abhijit.start} — ${p.muhurtas.abhijit.end}`,   description: 'Most auspicious time of the day',           type: 'good' });
    if (p.muhurtas.brahma)   out.push({ icon: Sparkles, label: 'Brahma Muhurta',    title: `${p.muhurtas.brahma.start} — ${p.muhurtas.brahma.end}`,     description: 'Ideal for meditation and spiritual practice', type: 'good' });
    if (p.muhurtas.govardhan) out.push({ icon: Sparkles, label: 'Govardhan Muhurta', title: `${p.muhurtas.govardhan.start} — ${p.muhurtas.govardhan.end}`, description: '', type: 'good' });
    p.muhurtas.durMuhurta?.forEach((d) =>
      out.push({ icon: AlertTriangle, label: 'Dur Muhurta', title: `${d.start} — ${d.end}`, description: 'Avoid starting new ventures', type: 'bad' }),
    );
    p.auspicious.amritKalam.forEach((a) =>
      out.push({ icon: CheckCircle, label: a.name, title: `${a.start} — ${a.end}`, description: 'Most auspicious for all activities', type: 'good' }),
    );
    return out;
  }, [p]);

  const inauspicious: Item[] = useMemo(() => {
    if (!p) return [];
    const out: Item[] = [];
    if (p.inauspicious.rahuKalam)      out.push({ icon: Droplets,      label: 'Rahu Kalam',      title: `${p.inauspicious.rahuKalam.start} — ${p.inauspicious.rahuKalam.end}`,           description: 'Inauspicious period ruled by Rahu',      type: 'bad' });
    if (p.inauspicious.yamagandaKalam) out.push({ icon: Droplets,      label: 'Yamaganda Kalam', title: `${p.inauspicious.yamagandaKalam.start} — ${p.inauspicious.yamagandaKalam.end}`, description: 'Inauspicious period ruled by Yamaganda', type: 'bad' });
    if (p.inauspicious.gulikaKalam)    out.push({ icon: Droplets,      label: 'Gulika Kalam',    title: `${p.inauspicious.gulikaKalam.start} — ${p.inauspicious.gulikaKalam.end}`,       description: 'Inauspicious period ruled by Gulika',    type: 'bad' });
    p.inauspicious.varjyam.forEach((v) =>
      out.push({ icon: AlertTriangle, label: v.name, title: `${v.start} — ${v.end}`, description: 'Avoid auspicious activities', type: 'bad' }),
    );
    return out;
  }, [p]);

  const solarData: Item[] = useMemo(() => {
    const out: Item[] = [];
    if (wind && wind.speed > 0) {
      out.push({
        icon: Wind,
        label: 'Solar Wind',
        title: `${Math.round(wind.speed)} km/s`,
        description: wind.density > 0 ? `Density ${wind.density.toFixed(1)} p/cm³` : 'Speed of charged particles from the Sun',
        type: 'core',
      });
    }
    if (latestKp) {
      const t: EventType = latestKp.kp >= 5 ? 'bad' : latestKp.kp >= 3 ? 'core' : 'good';
      out.push({
        icon: Activity,
        label: 'Kp Index',
        title: `${latestKp.kp.toFixed(1)} — ${latestKp.status}`,
        description: latestKp.kp >= 5 ? 'Geomagnetic storm conditions' : latestKp.kp >= 3 ? 'Geomagnetic activity is unsettled' : 'Geomagnetic field is calm',
        type: t,
      });
    }
    if (storms && storms.length > 0) {
      const recent = storms[0];
      out.push({
        icon: AlertTriangle,
        label: 'Recent Geomagnetic Storm',
        title: `Kp ${recent.kpoIndex} · ${recent.peakTime?.split('T')[0] || ''}`,
        description: 'NOAA-classified geomagnetic disturbance',
        type: 'bad',
      });
    }
    if (neos && neos.length > 0) {
      const hazardous = neos.filter((n) => n.isPotentiallyHazardous).length;
      out.push({
        icon: Star,
        label: 'Near-Earth Objects (today)',
        title: `${neos.length} tracked${hazardous > 0 ? ` · ${hazardous} hazardous` : ''}`,
        description: 'NASA NeoWs feed',
        type: hazardous > 0 ? 'bad' : 'core',
      });
    }
    return out;
  }, [wind, latestKp, storms, neos]);

  const events =
    activeTab === 'festivals'    ? festivals    :
    activeTab === 'core'         ? core         :
    activeTab === 'muhurtas'     ? muhurtas     :
    activeTab === 'inauspicious' ? inauspicious :
    activeTab === 'solar'        ? solarData    : [];

  const showSkeleton = (activeTab === 'solar' && isSolarLoading) || (activeTab !== 'solar' && isLoading);

  return (
    <>
      <div className="pointer-events-auto">
        <GlassPanel className="cursor-pointer hover:bg-[var(--bg-card-hover)] transition-colors" onClick={() => setIsOpen(true)}>
          <div className="flex items-center gap-3 px-5 py-4">
            <div className="relative">
              <Calendar className="w-5 h-5 text-[var(--accent-gold)]" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[var(--accent-gold)] animate-pulse" />
            </div>
            <div className="text-left">
              <span className="font-display text-sm tracking-widest text-[var(--accent-gold)] uppercase block">Today</span>
              <span className="text-xs text-[var(--text-secondary)]">View events</span>
            </div>
          </div>
        </GlassPanel>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsOpen(false); setActiveTab('festivals'); }}
              className="fixed inset-0 bg-black/90 backdrop-blur-3xl pointer-events-auto"
              style={{ zIndex: 'var(--z-overlay)' }}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="fixed left-4 right-4 bottom-4 md:left-8 md:right-8 md:bottom-8 lg:left-12 lg:right-12 lg:bottom-12 top-32 pointer-events-auto"
              style={{ zIndex: 'var(--z-modal)' }}
            >
              <GlassPanel className="w-full h-full flex flex-col shadow-2xl backdrop-blur-3xl overflow-hidden rounded-3xl border-[var(--border-strong)] bg-black/60">
                <div className="flex items-center justify-between px-8 py-6 border-b border-[var(--border-default)] shrink-0">
                  <div className="flex items-center gap-4">
                    <Calendar className="w-7 h-7 text-[var(--accent-gold)]" />
                    <div>
                      <h2 className="font-display text-3xl text-[var(--accent-gold)] tracking-widest uppercase">Today's Events</h2>
                      <p className="text-base text-[var(--text-secondary)]">
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setIsOpen(false); setActiveTab('festivals'); }}
                    className="p-3 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-card-hover)] transition-colors"
                  >
                    <X size={22} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]" />
                  </button>
                </div>

                <div className="flex items-center gap-2 px-8 py-4 border-b border-[var(--border-hairline)] shrink-0 overflow-x-auto">
                  {TABS.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap
                          ${isActive ? 'bg-[var(--accent-gold)] text-[var(--text-on-accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'}`}
                      >
                        <Icon size={16} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6">
                  {showSkeleton ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} variant="card" className="h-24" />)}
                    </div>
                  ) : events.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start content-start">
                      {events.map((event, i) => {
                        const Icon = event.icon;
                        const colors: Record<EventType, string> = {
                          festival: 'border-[var(--accent-gold)]/20 bg-[var(--accent-gold)]/5 hover:border-[var(--accent-gold)]/40',
                          core:     'border-[var(--accent-cool)]/20 bg-[var(--accent-cool)]/5 hover:border-[var(--accent-cool)]/40',
                          good:     'border-[var(--status-good)]/20 bg-[var(--status-good)]/5 hover:border-[var(--status-good)]/40',
                          bad:      'border-[var(--status-bad)]/20 bg-[var(--status-bad)]/5 hover:border-[var(--status-bad)]/40',
                        };
                        const iconColors: Record<EventType, string> = {
                          festival: 'text-[var(--accent-gold)] bg-[var(--accent-gold)]/10',
                          core:     'text-[var(--accent-cool)] bg-[var(--accent-cool)]/10',
                          good:     'text-[var(--status-good)] bg-[var(--status-good)]/10',
                          bad:      'text-[var(--status-bad)] bg-[var(--status-bad)]/10',
                        };
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className={cn('flex flex-col p-4 rounded-xl border transition-all duration-300 w-full', colors[event.type])}
                          >
                            <div className="flex items-start gap-4">
                              <div className={cn('p-2.5 rounded-lg shrink-0 mt-0.5', iconColors[event.type])}>
                                <Icon size={20} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className={cn('text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)] block font-display mb-1', getTypographyClass(event.label, true))}>{event.label}</span>
                                <span className={cn('text-base text-[var(--text-primary)] leading-tight block', getTypographyClass(event.title, true))}>{event.title}</span>
                                {event.description && (
                                  <p className={cn('text-xs text-[var(--text-secondary)] leading-relaxed mt-2', getTypographyClass(event.description, false))}>{event.description}</p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full opacity-40">
                      <Calendar size={56} className="mb-4 opacity-20" />
                      <p className="font-display tracking-widest text-base uppercase">No events in this category</p>
                    </div>
                  )}
                </div>
              </GlassPanel>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
