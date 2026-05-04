import { useState } from 'react';
import { usePanchang } from '../hooks/useAstrology';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Shimmer } from '../components/ui/Shimmer';
import { Clock, Sun, Moon, Star, MapPin, Calendar, AlertTriangle, CheckCircle, Compass, Zap, BookOpen, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SectionCard = ({ title, icon: Icon, children, defaultOpen = true }: { title: string; icon: any; children: React.ReactNode; defaultOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <GlassPanel className="overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-3">
          <Icon className="w-4 h-4 text-gold" />
          <h3 className="font-display text-base tracking-widest text-gold uppercase">{title}</h3>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-secondary" /> : <ChevronDown className="w-4 h-4 text-secondary" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-4 pb-4">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassPanel>
  );
};

const TimeBadge = ({ label, time }: { label: string; time: string }) => (
  <div className="flex flex-col items-center p-3 bg-white/5 rounded-lg border border-white/10">
    <span className="text-xs text-secondary uppercase tracking-wider mb-1">{label}</span>
    <span className="text-primary font-data text-sm">{time}</span>
  </div>
);

const MuhurtaBadge = ({ name, start, end, variant = 'default' }: { name: string; start: string; end: string; variant?: 'default' | 'good' | 'bad' }) => {
  const colors = {
    default: 'border-gold/20 bg-gold/5 text-gold',
    good: 'border-green-500/20 bg-green-500/5 text-green-400',
    bad: 'border-red-500/20 bg-red-500/5 text-red-400',
  };
  return (
    <div className={`flex flex-col p-2 rounded border ${colors[variant]}`}>
      <span className="text-xs font-bold tracking-wider uppercase">{name}</span>
      <span className="text-sm font-data opacity-80">{start} — {end}</span>
    </div>
  );
};

const PlanetRow = ({ planet, rashi, degree, isRetrograde, dignity }: { planet: string; rashi: string; degree: string; isRetrograde: boolean; dignity: string }) => {
  const dignityColors: Record<string, string> = {
    exalted: 'text-green-400',
    own: 'text-blue-400',
    debilitated: 'text-red-400',
    neutral: 'text-purple-400',
  };
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-3">
        <span className="text-primary font-data text-base w-20">{planet}</span>
        {isRetrograde && <span className="text-xs text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded font-bold">R</span>}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-secondary text-base font-data">{rashi}</span>
        <span className="text-secondary text-base font-data">{degree}</span>
        <span className={`text-sm font-bold uppercase tracking-wider ${dignityColors[dignity] || 'text-purple-400'}`}>{dignity}</span>
      </div>
    </div>
  );
};

const ChoghadiyaRow = ({ interval }: { interval: { name: string; startTime: string; endTime: string; rating: 'good' | 'bad' | 'neutral' } }) => {
  const colors = {
    good: 'bg-green-500/10 border-green-500/20 text-green-400',
    bad: 'bg-red-500/10 border-red-500/20 text-red-400',
    neutral: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400',
  };
  return (
    <div className={`flex items-center justify-between p-2 rounded border ${colors[interval.rating]}`}>
      <span className="text-xs font-bold tracking-wider">{interval.name}</span>
      <span className="text-sm font-data opacity-80">{interval.startTime} — {interval.endTime}</span>
    </div>
  );
};

export const PanchangPage = () => {
  const { data: p, isLoading, isError } = usePanchang();

  if (isError) {
    return (
      <div className="relative w-full h-full min-h-screen flex items-center justify-center pt-24 pb-20">
        <GlassPanel className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="font-display text-xl text-gold mb-2">Failed to Load Panchang</h2>
          <p className="text-secondary text-sm">Unable to calculate celestial data</p>
        </GlassPanel>
      </div>
    );
  }

  if (isLoading || !p) {
    return (
      <div className="relative w-full h-full min-h-screen flex items-center justify-center pt-24 pb-20">
        <div className="max-w-5xl w-full px-6 space-y-4">
          <Shimmer className="h-8 w-64 opacity-20" />
          <Shimmer className="h-32 w-full opacity-10" />
          <Shimmer className="h-32 w-full opacity-10" />
          <Shimmer className="h-32 w-full opacity-10" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-screen overflow-y-auto pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl md:text-5xl text-gold tracking-widest uppercase mb-2">Panchang</h1>
          <p className="text-secondary text-base tracking-widest uppercase">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Core Panchang - Always visible */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <GlassPanel className="p-4 text-center">
            <span className="text-xs text-secondary uppercase tracking-wider block mb-1">Tithi</span>
            <span className="text-gold font-display text-lg">{p.core.tithi.name}</span>
            <span className="text-sm text-secondary block mt-1">{p.core.tithi.paksha}</span>
          </GlassPanel>
          <GlassPanel className="p-4 text-center">
            <span className="text-xs text-secondary uppercase tracking-wider block mb-1">Nakshatra</span>
            <span className="text-gold font-display text-lg">{p.core.nakshatra.name}</span>
            <span className="text-sm text-secondary block mt-1">Pada {p.core.nakshatra.pada}</span>
          </GlassPanel>
          <GlassPanel className="p-4 text-center">
            <span className="text-xs text-secondary uppercase tracking-wider block mb-1">Yoga</span>
            <span className="text-gold font-display text-lg">{p.core.yoga.name}</span>
          </GlassPanel>
          <GlassPanel className="p-4 text-center">
            <span className="text-xs text-secondary uppercase tracking-wider block mb-1">Karana</span>
            <span className="text-gold font-display text-lg">{p.core.karana.name}</span>
          </GlassPanel>
        </div>

        {/* Calendar Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <GlassPanel className="p-3 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-gold" />
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Vara</span>
              <span className="text-primary text-sm">{p.core.varaName}</span>
            </div>
          </GlassPanel>
          <GlassPanel className="p-3 flex items-center gap-3">
            <BookOpen className="w-4 h-4 text-gold" />
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Masa</span>
              <span className="text-primary text-sm">{p.core.masa.name}{p.core.masa.isAdhika ? ' (Adhika)' : ''}</span>
            </div>
          </GlassPanel>
          <GlassPanel className="p-3 flex items-center gap-3">
            <Star className="w-4 h-4 text-gold" />
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Ritu</span>
              <span className="text-primary text-sm">{p.core.ritu}</span>
            </div>
          </GlassPanel>
          <GlassPanel className="p-3 flex items-center gap-3">
            <MapPin className="w-4 h-4 text-gold" />
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Ayana</span>
              <span className="text-primary text-sm">{p.core.ayana}</span>
            </div>
          </GlassPanel>
        </div>

        {/* Samvat */}
        <GlassPanel className="p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Vikram Samvat</span>
              <span className="text-primary font-data">{p.core.samvat.vikram}</span>
            </div>
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Shaka Samvat</span>
              <span className="text-primary font-data">{p.core.samvat.shaka}</span>
            </div>
            <div>
              <span className="text-xs text-secondary uppercase tracking-wider block">Samvatsara</span>
              <span className="text-primary font-data">{p.core.samvat.samvatsara}</span>
            </div>
          </div>
        </GlassPanel>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Sunrise/Sunset/Moonrise/Moonset */}
          <SectionCard title="Solar & Lunar Times" icon={Clock}>
            <div className="grid grid-cols-2 gap-3">
              <TimeBadge label="Sunrise" time={p.times.sunrise} />
              <TimeBadge label="Sunset" time={p.times.sunset} />
              <TimeBadge label="Moonrise" time={p.times.moonrise} />
              <TimeBadge label="Moonset" time={p.times.moonset} />
            </div>
          </SectionCard>

          {/* Muhurtas */}
          <SectionCard title="Muhurtas" icon={Sun}>
            <div className="space-y-3">
              {p.muhurtas.abhijit && <MuhurtaBadge name="Abhijit Muhurta" start={p.muhurtas.abhijit.start} end={p.muhurtas.abhijit.end} variant="good" />}
              {p.muhurtas.brahma && <MuhurtaBadge name="Brahma Muhurta" start={p.muhurtas.brahma.start} end={p.muhurtas.brahma.end} variant="good" />}
              {p.muhurtas.govardhan && <MuhurtaBadge name="Govardhan Muhurta" start={p.muhurtas.govardhan.start} end={p.muhurtas.govardhan.end} variant="good" />}
              {p.muhurtas.durMuhurta && p.muhurtas.durMuhurta.map((d, i) => (
                <MuhurtaBadge key={i} name={d.name} start={d.start} end={d.end} variant="bad" />
              ))}
              {!p.muhurtas.abhijit && !p.muhurtas.brahma && !p.muhurtas.govardhan && !p.muhurtas.durMuhurta && (
                <p className="text-secondary text-base text-center py-4">No muhurtas available</p>
              )}
            </div>
          </SectionCard>

          {/* Inauspicious Times */}
          <SectionCard title="Inauspicious Times" icon={AlertTriangle}>
            <div className="space-y-3">
              {p.inauspicious.rahuKalam && <MuhurtaBadge name="Rahu Kalam" start={p.inauspicious.rahuKalam.start} end={p.inauspicious.rahuKalam.end} variant="bad" />}
              {p.inauspicious.yamagandaKalam && <MuhurtaBadge name="Yamaganda Kalam" start={p.inauspicious.yamagandaKalam.start} end={p.inauspicious.yamagandaKalam.end} variant="bad" />}
              {p.inauspicious.gulikaKalam && <MuhurtaBadge name="Gulika Kalam" start={p.inauspicious.gulikaKalam.start} end={p.inauspicious.gulikaKalam.end} variant="bad" />}
              {p.inauspicious.varjyam.map((v, i) => (
                <MuhurtaBadge key={i} name={v.name} start={v.start} end={v.end} variant="bad" />
              ))}
              {p.inauspicious.varjyam.length === 0 && !p.inauspicious.rahuKalam && !p.inauspicious.yamagandaKalam && !p.inauspicious.gulikaKalam && (
                <p className="text-secondary text-base text-center py-4">No inauspicious periods today</p>
              )}
            </div>
          </SectionCard>

          {/* Auspicious Times */}
          <SectionCard title="Auspicious Times" icon={CheckCircle}>
            <div className="space-y-3">
              {p.auspicious.amritKalam.map((a, i) => (
                <MuhurtaBadge key={i} name={a.name} start={a.start} end={a.end} variant="good" />
              ))}
              {p.auspicious.amritKalam.length === 0 && (
                <p className="text-secondary text-base text-center py-4">No Amrit Kalam today</p>
              )}
            </div>
          </SectionCard>

          {/* Disha Shoola */}
          <SectionCard title="Disha Shoola (Direction)" icon={Compass}>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-red-500/5 border border-red-500/20 rounded">
                <span className="text-sm text-red-400 uppercase tracking-wider">Inauspicious</span>
                <span className="text-red-400 font-bold">{p.dishaShoola.inauspiciousDirection}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-500/5 border border-green-500/20 rounded">
                <span className="text-sm text-green-400 uppercase tracking-wider">Safe</span>
                <span className="text-green-400 font-bold">{p.dishaShoola.safeDirections.join(', ')}</span>
              </div>
            </div>
          </SectionCard>

          {/* Hora & Panchak */}
          <SectionCard title="Hora & Panchak" icon={Zap}>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span className="text-sm text-secondary uppercase tracking-wider">Current Hora</span>
                <span className="text-gold font-bold">{p.currentHora}</span>
              </div>
              <div className={`p-3 rounded border ${p.panchak.isPanchak ? 'bg-red-500/5 border-red-500/20' : 'bg-green-500/5 border-green-500/20'}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm uppercase tracking-wider">{p.panchak.isPanchak ? 'Panchak Active' : 'No Panchak'}</span>
                  {p.panchak.isPanchak ? <AlertTriangle className="w-3 h-3 text-red-400" /> : <CheckCircle className="w-3 h-3 text-green-400" />}
                </div>
                {p.panchak.isPanchak && (
                  <p className="text-sm text-secondary mt-1">{p.panchak.description}</p>
                )}
              </div>
            </div>
          </SectionCard>

          {/* Special Yogas */}
          <SectionCard title="Special Yogas" icon={Star}>
            <div className="space-y-2">
              {p.specialYogas.map((sy, i) => (
                <div key={i} className={`p-3 rounded border ${sy.isAuspicious ? 'bg-green-500/5 border-green-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {sy.isAuspicious ? <CheckCircle className="w-3 h-3 text-green-400" /> : <AlertTriangle className="w-3 h-3 text-yellow-400" />}
                    <span className="text-primary font-bold text-sm">{sy.name}</span>
                  </div>
                  <p className="text-sm text-secondary">{sy.description}</p>
                </div>
              ))}
              {p.specialYogas.length === 0 && (
                <p className="text-secondary text-base text-center py-4">No special yogas today</p>
              )}
            </div>
          </SectionCard>

          {/* Moon & Sun Rashis */}
          <SectionCard title="Moon & Sun Positions" icon={Moon}>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span className="text-sm text-secondary uppercase tracking-wider">Moon Rashi</span>
                <span className="text-primary font-bold">{p.moonRashi.name}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span className="text-sm text-secondary uppercase tracking-wider">Sun Rashi</span>
                <span className="text-primary font-bold">{p.sunRashi.name}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span className="text-sm text-secondary uppercase tracking-wider">Sun Nakshatra</span>
                <span className="text-primary font-bold">{p.sunNakshatra.name} (Pada {p.sunNakshatra.pada})</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded">
                <span className="text-sm text-secondary uppercase tracking-wider">Udaya Lagna</span>
                <span className="text-primary font-bold">{p.udayaLagna}</span>
              </div>
            </div>
          </SectionCard>

          {/* Planetary Positions */}
          <SectionCard title="Planetary Positions" icon={Star} defaultOpen={false}>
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
          </SectionCard>

          {/* Choghadiya */}
          <SectionCard title="Choghadiya" icon={Clock} defaultOpen={false}>
            <div className="space-y-4">
              <div>
                <span className="text-sm text-secondary uppercase tracking-wider block mb-2">Day</span>
                <div className="space-y-1">
                  {p.choghadiya.day.map((c, i) => (
                    <ChoghadiyaRow key={i} interval={c} />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-sm text-secondary uppercase tracking-wider block mb-2">Night</span>
                <div className="space-y-1">
                  {p.choghadiya.night.map((c, i) => (
                    <ChoghadiyaRow key={i} interval={c} />
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Gowri Panchangam */}
          <SectionCard title="Gowri Panchangam" icon={Clock} defaultOpen={false}>
            <div className="space-y-4">
              <div>
                <span className="text-sm text-secondary uppercase tracking-wider block mb-2">Day</span>
                <div className="space-y-1">
                  {p.gowri.day.map((g, i) => (
                    <ChoghadiyaRow key={i} interval={g} />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-sm text-secondary uppercase tracking-wider block mb-2">Night</span>
                <div className="space-y-1">
                  {p.gowri.night.map((g, i) => (
                    <ChoghadiyaRow key={i} interval={g} />
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Transitions */}
          <SectionCard title="Tithi Transitions" icon={ArrowRight} defaultOpen={false}>
            <div className="space-y-1">
              {p.tithiTransitions.map((t, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-primary text-sm">{t.name}</span>
                  <span className="text-secondary text-base font-data">{t.startTime} — {t.endTime}</span>
                </div>
              ))}
              {p.tithiTransitions.length === 0 && <p className="text-secondary text-base text-center py-4">No transitions today</p>}
            </div>
          </SectionCard>

          <SectionCard title="Nakshatra Transitions" icon={ArrowRight} defaultOpen={false}>
            <div className="space-y-1">
              {p.nakshatraTransitions.map((n, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-primary text-sm">{n.name}</span>
                  <span className="text-secondary text-base font-data">{n.startTime} — {n.endTime}</span>
                </div>
              ))}
              {p.nakshatraTransitions.length === 0 && <p className="text-secondary text-base text-center py-4">No transitions today</p>}
            </div>
          </SectionCard>

          {/* Festivals */}
          <SectionCard title="Festivals" icon={Star} defaultOpen={false}>
            <div className="space-y-3">
              {p.festivals.map((f, i) => (
                <div key={i} className="p-3 bg-gold/5 border border-gold/20 rounded">
                  <span className="text-gold font-bold text-sm">{f.name}</span>
                  {f.description && <p className="text-sm text-secondary mt-1">{f.description}</p>}
                  {f.isFastingDay && <span className="text-xs text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded mt-1 inline-block">Fasting Day</span>}
                </div>
              ))}
              {p.festivals.length === 0 && <p className="text-secondary text-base text-center py-4">No festivals today</p>}
            </div>
          </SectionCard>

          {/* Dasha */}
          <SectionCard title="Vimshottari Dasha" icon={BookOpen} defaultOpen={false}>
            <div className="p-3 bg-white/5 rounded">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-secondary uppercase tracking-wider">Current Mahadasha</span>
                <span className="text-gold font-bold">{p.dasha.planet}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-secondary uppercase tracking-wider">Ends</span>
                <span className="text-primary font-data text-sm">{p.dasha.endTime}</span>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Provider */}
        <div className="text-center mt-8">
          <p className="text-sm text-secondary tracking-widest uppercase opacity-50">{p.provider}</p>
        </div>
      </div>
    </div>
  );
};

export default PanchangPage;
