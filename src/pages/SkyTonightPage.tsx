import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Star, Eye, EyeOff, Sunrise, Sunset, ArrowLeft, Sparkles, Image as ImageIcon, ExternalLink,
} from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { QueryBoundary } from '../components/ui/QueryBoundary';
import { Skeleton } from '../components/ui/Skeleton';
import { useSkyTonight } from '../hooks/useSkyTonight';
import { useLocationStore } from '../store/useLocationStore';
import { useAPOD } from '../hooks/useNasa';
import { usePanchang } from '../hooks/useAstrology';
import { WeatherCard } from '../components/ui/WeatherCard';
import { SunMoonTimeline } from '../components/ui/SunMoonTimeline';
import { TodayEvents } from '../components/hud/TodayEvents';
import { tithiToMoon } from '../lib/moonPhase';
import type { PlanetVisibility } from '../services/skyTonight';

const PlanetCard = ({ p }: { p: PlanetVisibility }) => (
  <motion.article
    initial={{ opacity: 0, x: -12 }}
    animate={{ opacity: 1, x: 0 }}
    className="flex items-center justify-between p-4 rounded-xl border"
    style={{
      backgroundColor: p.isVisible ? 'color-mix(in srgb, var(--accent-gold) 8%, transparent)' : 'var(--surface-1)',
      borderColor:     p.isVisible ? 'color-mix(in srgb, var(--accent-gold) 30%, transparent)' : 'var(--border-default)',
      opacity:         p.isVisible ? 1 : 0.6,
    }}
  >
    <div className="flex items-center gap-3">
      <span className="text-2xl w-7 text-center" style={{ color: 'var(--accent-gold)' }}>{p.symbol}</span>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-display text-sm tracking-tight text-[var(--text-primary)]">{p.name}</span>
          {p.isRetrograde && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
              style={{ color: 'var(--status-bad)', backgroundColor: 'color-mix(in srgb, var(--status-bad) 12%, transparent)' }}
            >R</span>
          )}
        </div>
        <span className="block text-xs text-[var(--text-secondary)] font-data">{p.constellation}</span>
      </div>
    </div>
    <div className="text-right">
      <div className="flex items-center gap-1 justify-end">
        {p.isVisible ? (
          <>
            <Eye size={12} style={{ color: 'var(--status-good)' }} />
            <span className="text-xs font-data" style={{ color: 'var(--status-good)' }}>Alt {p.altitudeDeg}°</span>
          </>
        ) : (
          <>
            <EyeOff size={12} style={{ color: 'var(--text-tertiary)' }} />
            <span className="text-xs font-data text-[var(--text-tertiary)]">Below horizon</span>
          </>
        )}
      </div>
      <span className="block text-[11px] text-[var(--text-secondary)] font-data mt-1">mag {p.magnitude.toFixed(1)} · {p.notes}</span>
    </div>
  </motion.article>
);

const SectionCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <section
    className={`rounded-xl border p-5 ${className}`}
    style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
  >
    {children}
  </section>
);

export const SkyTonightPage = () => {
  const navigate = useNavigate();
  const city = useLocationStore(s => s.city);
  const country = useLocationStore(s => s.country);
  const sky = useSkyTonight();
  const apod = useAPOD();
  const { data: panchang } = usePanchang();

  return (
    <PageShell
      title="Sky Today"
      eyebrow="Live sky"
      subtitle={[city, country].filter(Boolean).join(', ') || 'Your location'}
      maxWidth="7xl"
      rightSlot={
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition-colors text-xs font-display tracking-widest uppercase"
        >
          <ArrowLeft size={14} />
          Back to Cosmos
        </button>
      }
    >
      <div className="relative">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {panchang && (
              <SectionCard>
                <span className="eyebrow flex items-center gap-1.5 mb-3">
                  <Sparkles size={10} /> Sun &amp; Moon Timeline
                </span>
                <SunMoonTimeline
                  sunrise={panchang.times.sunrise}
                  sunset={panchang.times.sunset}
                  moonrise={panchang.times.moonrise}
                  moonset={panchang.times.moonset}
                  showNow
                  moonIllumination={tithiToMoon(panchang.core.tithi.name, panchang.core.tithi.paksha).illumination}
                  moonWaxing={tithiToMoon(panchang.core.tithi.name, panchang.core.tithi.paksha).waxing}
                />
              </SectionCard>
            )}
            <QueryBoundary
              isLoading={sky.isLoading}
              isError={sky.isError}
              data={sky.data}
              loadingFallback={
                <SectionCard>
                  <div className="flex flex-col gap-3">
                    {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} variant="block" className="h-14" />)}
                  </div>
                </SectionCard>
              }
              errorTitle="Could not compute visibility"
              errorMessage="Panchang data did not load."
              onRetry={() => window.location.reload()}
            >
              {(planets) => (
                <>
                  <SectionCard>
                    <span className="eyebrow flex items-center gap-1.5 mb-3">
                      <Sparkles size={10} /> Right now
                    </span>
                    <h2 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-4 flex items-center gap-2">
                      <Eye size={16} className="text-[var(--accent-gold)]" />
                      Visible above the horizon
                    </h2>
                    <div className="space-y-2">
                      {planets.filter((p) => p.isVisible).length === 0 ? (
                        <p className="text-sm text-[var(--text-secondary)] py-4 text-center">No major planets are above the horizon.</p>
                      ) : (
                        planets.filter((p) => p.isVisible).map((p) => <PlanetCard key={p.name} p={p} />)
                      )}
                    </div>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-4 flex items-center gap-2">
                      <Star size={16} className="text-[var(--accent-gold)]" />
                      Rise &amp; Set
                    </h2>
                    <div className="space-y-2">
                      {planets.map((p) => (
                        <div
                          key={p.name}
                          className="flex items-center justify-between p-3 rounded-xl border"
                          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border-hairline)' }}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-6 text-center" style={{ color: 'var(--accent-gold)' }}>{p.symbol}</span>
                            <span className="font-data text-sm text-[var(--text-primary)]">{p.name}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                              <Sunrise size={12} style={{ color: 'var(--accent-warm)' }} />
                              <span className="text-xs font-data text-[var(--text-secondary)]">{p.riseTime}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Sunset size={12} style={{ color: 'var(--accent-warm-soft)' }} />
                              <span className="text-xs font-data text-[var(--text-secondary)]">{p.setTime}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </>
              )}
            </QueryBoundary>
          </div>

          <div className="space-y-6">
            <TodayEvents />
            <WeatherCard showForecast />

            <SectionCard className="overflow-hidden">
              <span className="eyebrow flex items-center gap-1.5 mb-2">
                <ImageIcon size={10} /> NASA
              </span>
              <h3 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-3">
                Picture of the Day
              </h3>
              {apod.isLoading ? (
                <Skeleton variant="card" className="w-full h-48" />
              ) : apod.isError || !apod.data?.url ? (
                <div
                  className="rounded-lg p-4 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--status-warn) 8%, transparent)',
                    borderColor:     'color-mix(in srgb, var(--status-warn) 30%, transparent)',
                    border: '1px solid',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <p className="text-[var(--text-primary)] font-medium mb-1.5">{apod.data?.title ?? 'NASA APOD unavailable'}</p>
                  <p className="opacity-90">{apod.data?.explanation ?? 'Unable to reach NASA right now.'}</p>
                  <a
                    href="https://api.nasa.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[var(--accent-gold)] tracking-widest uppercase text-[10px]"
                  >
                    Get a free key <ExternalLink size={10} />
                  </a>
                </div>
              ) : (
                <>
                  {apod.data.media_type === 'image' ? (
                    <img
                      src={apod.data.url}
                      alt={apod.data.title}
                      loading="lazy"
                      className="w-full h-48 object-cover rounded-lg mb-3 border border-[var(--border-hairline)]"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    />
                  ) : (
                    <iframe
                      src={apod.data.url}
                      title={apod.data.title}
                      loading="lazy"
                      className="w-full h-48 rounded-lg mb-3 border border-[var(--border-hairline)]"
                    />
                  )}
                  <h4 className="font-display text-sm text-[var(--text-primary)] mb-1 tracking-tight">{apod.data.title}</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-6">{apod.data.explanation}</p>
                </>
              )}
            </SectionCard>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

export default SkyTonightPage;
