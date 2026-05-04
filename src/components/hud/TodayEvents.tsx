import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePanchang } from '../../hooks/useAstrology';
import { GlassPanel } from '../ui/GlassPanel';
import { Calendar, X, Star, Sun, Moon, AlertTriangle, CheckCircle, Sparkles, Flame, Droplets, Wind, Activity } from 'lucide-react';
import { cn, getTypographyClass } from '../../lib/utils';

const TABS = [
  { id: 'festivals', label: 'Festivals', icon: Star },
  { id: 'core', label: 'Core Panchang', icon: Sun },
  { id: 'muhurtas', label: 'Muhurtas', icon: Sparkles },
  { id: 'inauspicious', label: 'Inauspicious', icon: AlertTriangle },
  { id: 'solar', label: 'Solar Weather', icon: Wind },
];

export const TodayEvents = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('festivals');
  const { data: p, isLoading } = usePanchang();

  const festivals = (p?.festivals || []).map(f => ({
    icon: Star,
    label: 'Festival',
    title: f.name,
    description: f.description || '',
    type: 'festival' as const,
  }));

  const core = [
    p?.core.tithi ? { icon: Moon, label: 'Tithi', title: p.core.tithi.name, description: p.core.tithi.paksha, type: 'core' as const } : null,
    p?.core.nakshatra ? { icon: Star, label: 'Nakshatra', title: p.core.nakshatra.name, description: `Pada ${p.core.nakshatra.pada} · Lord: ${p.core.nakshatra.lord}`, type: 'core' as const } : null,
    p?.core.yoga ? { icon: Sun, label: 'Yoga', title: p.core.yoga.name, description: '', type: 'core' as const } : null,
    p?.core.karana ? { icon: Flame, label: 'Karana', title: p.core.karana.name, description: '', type: 'core' as const } : null,
  ].filter(Boolean);

  const muhurtas = [
    p?.muhurtas.abhijit ? { icon: Sparkles, label: 'Abhijit Muhurta', title: `${p.muhurtas.abhijit.start} — ${p.muhurtas.abhijit.end}`, description: 'Most auspicious time of the day', type: 'good' as const } : null,
    p?.muhurtas.brahma ? { icon: Sparkles, label: 'Brahma Muhurta', title: `${p.muhurtas.brahma.start} — ${p.muhurtas.brahma.end}`, description: 'Ideal for meditation and spiritual practices', type: 'good' as const } : null,
    p?.muhurtas.govardhan ? { icon: Sparkles, label: 'Govardhan Muhurta', title: `${p.muhurtas.govardhan.start} — ${p.muhurtas.govardhan.end}`, description: '', type: 'good' as const } : null,
    ...(p?.muhurtas.durMuhurta || []).map((d) => ({ icon: AlertTriangle, label: 'Dur Muhurta', title: `${d.start} — ${d.end}`, description: 'Avoid starting new ventures', type: 'bad' as const })),
  ].filter(Boolean);

  const inauspicious = [
    p?.inauspicious.rahuKalam ? { icon: Droplets, label: 'Rahu Kalam', title: `${p.inauspicious.rahuKalam.start} — ${p.inauspicious.rahuKalam.end}`, description: 'Inauspicious period ruled by Rahu', type: 'bad' as const } : null,
    p?.inauspicious.yamagandaKalam ? { icon: Droplets, label: 'Yamaganda Kalam', title: `${p.inauspicious.yamagandaKalam.start} — ${p.inauspicious.yamagandaKalam.end}`, description: 'Inauspicious period ruled by Yamaganda', type: 'bad' as const } : null,
    p?.inauspicious.gulikaKalam ? { icon: Droplets, label: 'Gulika Kalam', title: `${p.inauspicious.gulikaKalam.start} — ${p.inauspicious.gulikaKalam.end}`, description: 'Inauspicious period ruled by Gulika', type: 'bad' as const } : null,
    ...(p?.inauspicious.varjyam || []).map((v) => ({ icon: AlertTriangle, label: v.name, title: `${v.start} — ${v.end}`, description: 'Avoid auspicious activities', type: 'bad' as const })),
  ].filter(Boolean);

  const auspicious = [
    ...(p?.auspicious.amritKalam || []).map((a) => ({ icon: CheckCircle, label: a.name, title: `${a.start} — ${a.end}`, description: 'Most auspicious time for all activities', type: 'good' as const })),
  ];

  const solarData = [
    { icon: Wind, label: 'Solar Wind', title: '340 km/s', description: 'Speed of charged particles from the Sun', type: 'core' as const },
    { icon: Activity, label: 'Kp Index', title: '2.0 — Quiet', description: 'Geomagnetic activity level is low', type: 'good' as const },
    { icon: Sun, label: 'Sunspot Number', title: '48', description: 'Moderate solar activity', type: 'core' as const },
    { icon: Sparkles, label: 'X-Ray Flux', title: 'B3.2', description: 'Background solar flare activity', type: 'core' as const },
    { icon: AlertTriangle, label: 'Geomagnetic Storm', title: 'G1 — Minor', description: 'Weak power grid fluctuations possible', type: 'bad' as const },
    { icon: Star, label: 'Aurora Outlook', title: 'Visible at high latitudes', description: 'Aurora may be visible above 60° geomagnetic latitude', type: 'good' as const },
  ];

  const getFilteredEvents = () => {
    switch (activeTab) {
      case 'festivals': return festivals;
      case 'core': return core;
      case 'muhurtas': return [...muhurtas, ...auspicious];
      case 'inauspicious': return inauspicious;
      case 'solar': return solarData;
      default: return [];
    }
  };

  const filteredEvents = getFilteredEvents();

  return (
    <>
      <div className="pointer-events-auto">
        <GlassPanel className="border-gold/20 bg-panel-bg/50 backdrop-blur-xl cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setIsOpen(true)}>
          <div className="flex items-center gap-3 px-5 py-4">
            <div className="relative">
              <Calendar className="w-5 h-5 text-gold" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-gold animate-pulse" />
            </div>
            <div className="text-left">
              <span className="font-display text-sm tracking-widest text-gold uppercase block">Today</span>
              <span className="text-xs text-secondary">View events</span>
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
              className="fixed inset-0 z-[55] bg-black/90 backdrop-blur-3xl pointer-events-auto"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="fixed left-4 right-4 bottom-4 md:left-8 md:right-8 md:bottom-8 lg:left-12 lg:right-12 lg:bottom-12 top-32 z-[60] pointer-events-auto"
            >
              <GlassPanel className="w-full h-full flex flex-col border-gold/30 bg-black/60 shadow-2xl backdrop-blur-3xl overflow-hidden rounded-3xl">
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 shrink-0">
                  <div className="flex items-center gap-4">
                    <Calendar className="w-7 h-7 text-gold" />
                    <div>
                      <h2 className="font-display text-3xl text-gold tracking-widest uppercase">Today's Events</h2>
                      <p className="text-base text-secondary">
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setIsOpen(false); setActiveTab('festivals'); }}
                    className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <X size={22} className="text-secondary hover:text-white" />
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 px-8 py-4 border-b border-white/5 shrink-0 overflow-x-auto">
                  {TABS.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-sm font-display tracking-wider uppercase transition-all whitespace-nowrap
                          ${isActive ? 'bg-gold/15 text-gold border border-gold/30' : 'text-secondary hover:text-primary hover:bg-white/5 border border-transparent'}`}
                      >
                        <Icon size={16} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-8 py-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-base text-secondary tracking-widest uppercase">Loading events...</p>
                    </div>
                  ) : filteredEvents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start content-start">
                      {filteredEvents.map((event, i) => {
                        const e = event as { icon: any; label: string; title: string; description?: string; type: string };
                        const Icon = e.icon;
                        const colors = {
                          festival: 'border-gold/20 bg-gold/5 hover:border-gold/40',
                          core: 'border-purple-500/20 bg-purple-500/5 hover:border-purple-500/40',
                          good: 'border-green-500/20 bg-green-500/5 hover:border-green-500/40',
                          bad: 'border-red-500/20 bg-red-500/5 hover:border-red-500/40',
                        };
                        const iconColors = {
                          festival: 'text-gold bg-gold/10',
                          core: 'text-purple-400 bg-purple-500/10',
                          good: 'text-green-400 bg-green-500/10',
                          bad: 'text-red-400 bg-red-500/10',
                        };
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className={`flex flex-col p-4 rounded-xl border transition-all duration-300 w-full ${colors[e.type as keyof typeof colors] || colors.core}`}
                          >
                            <div className="flex items-start gap-4">
                              <div className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${iconColors[e.type as keyof typeof iconColors] || iconColors.core}`}>
                                <Icon size={20} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className={cn("text-[10px] uppercase tracking-[0.2em] text-white/50 block font-display mb-1", getTypographyClass(e.label, true))}>{e.label}</span>
                                <span className={cn("text-base text-white/90 leading-tight block", getTypographyClass(e.title, true))}>{e.title}</span>
                                {e.description && (
                                  <p className={cn("text-xs text-white/60 leading-relaxed mt-2", getTypographyClass(e.description, false))}>{e.description}</p>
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
