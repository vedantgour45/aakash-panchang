import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Star, Eye, EyeOff, Sunrise, Sunset, ArrowLeft } from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import { QueryBoundary } from '../components/ui/QueryBoundary';
import { Skeleton } from '../components/ui/Skeleton';
import { useSkyTonight } from '../hooks/useSkyTonight';
import { useLocationStore } from '../store/useLocationStore';
import { useAPOD } from '../hooks/useNasa';
import type { PlanetVisibility } from '../services/skyTonight';

const PlanetCard = ({ p }: { p: PlanetVisibility }) => (
  <motion.article
    initial={{ opacity: 0, x: -12 }}
    animate={{ opacity: 1, x: 0 }}
    className="flex items-center justify-between p-3 rounded-md border"
    style={{
      backgroundColor: p.isVisible ? 'color-mix(in srgb, var(--accent-gold) 8%, transparent)' : 'var(--bg-subtle)',
      borderColor: p.isVisible ? 'color-mix(in srgb, var(--accent-gold) 30%, transparent)' : 'var(--border-default)',
      opacity: p.isVisible ? 1 : 0.6,
    }}
  >
    <div className="flex items-center gap-3">
      <span className="text-2xl w-7 text-center" style={{ color: 'var(--accent-gold)' }}>{p.symbol}</span>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-display text-sm tracking-tight text-[var(--text-primary)]">{p.name}</span>
          {p.isRetrograde && (
            <span
              className="text-[10px] px-1.5 rounded font-bold"
              style={{
                color: 'var(--status-bad)',
                backgroundColor: 'color-mix(in srgb, var(--status-bad) 12%, transparent)',
              }}
            >
              R
            </span>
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
      <span className="block text-[11px] text-[var(--text-secondary)] font-data mt-0.5">mag {p.magnitude.toFixed(1)} · {p.notes}</span>
    </div>
  </motion.article>
);

const SectionCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <section
    className={`rounded-lg border p-5 ${className}`}
    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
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

  return (
    <PageShell
      title="Sky Tonight"
      subtitle={[city, country].filter(Boolean).join(', ') || 'Your location'}
      maxWidth="6xl"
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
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
                  <h2 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-3 flex items-center gap-2">
                    <Eye size={16} className="text-[var(--accent-gold)]" />
                    Visible right now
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
                  <h2 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-3 flex items-center gap-2">
                    <Star size={16} className="text-[var(--accent-gold)]" />
                    Rise & Set
                  </h2>
                  <div className="space-y-2">
                    {planets.map((p) => (
                      <div key={p.name} className="flex items-center justify-between p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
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

        <div className="space-y-5">
          <SectionCard className="overflow-hidden">
            <h3 className="font-display text-sm text-[var(--text-primary)] tracking-tight mb-2">NASA Picture of the Day</h3>
            {apod.isLoading ? (
              <Skeleton variant="card" className="w-full h-44" />
            ) : apod.isError || !apod.data?.url ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">Unable to load APOD.</p>
            ) : (
              <>
                {apod.data.media_type === 'image' ? (
                  <img src={apod.data.url} alt={apod.data.title} className="w-full h-44 object-cover rounded-md mb-3 border border-[var(--border-hairline)]" />
                ) : (
                  <iframe src={apod.data.url} title={apod.data.title} className="w-full h-44 rounded-md mb-3 border border-[var(--border-hairline)]" />
                )}
                <h4 className="font-display text-sm text-[var(--text-primary)] mb-1 tracking-tight">{apod.data.title}</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-5">{apod.data.explanation}</p>
              </>
            )}
          </SectionCard>
        </div>
      </div>
    </PageShell>
  );
};

export default SkyTonightPage;
