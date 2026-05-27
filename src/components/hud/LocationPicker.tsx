import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, LocateFixed, X, Loader2, Check } from 'lucide-react';
import { useLocationStore } from '../../store/useLocationStore';
import { useCitySearch } from '../../hooks/useCitySearch';
import type { CityResult } from '../../services/geocoding';

const statusLabel: Record<string, string> = {
  default: 'Default',
  detecting: 'Locating…',
  gps: 'Your location',
  ip: 'Approx. (IP)',
  manual: 'Selected',
};

export const LocationPicker = () => {
  const city = useLocationStore(s => s.city);
  const country = useLocationStore(s => s.country);
  const status = useLocationStore(s => s.status);
  const setManualLocation = useLocationStore(s => s.setManualLocation);
  const detectMyLocation = useLocationStore(s => s.detectMyLocation);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { data: results, isFetching } = useCitySearch(query);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const choose = (c: CityResult) => {
    setManualLocation({
      coords: { lat: c.lat, lon: c.lon, tzone: c.timezone },
      city: c.name,
      country: c.country,
    });
    setOpen(false);
    setQuery('');
  };

  const label = [city, country].filter(Boolean).join(', ') || 'Set location';

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-9 px-3.5 rounded-full border transition-colors max-w-[220px] hover:border-[var(--border-strong)]"
        style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
        aria-label="Change location"
        aria-expanded={open}
      >
        <MapPin size={13} className="text-[var(--accent-gold)] shrink-0" />
        <span className="text-xs font-data text-[var(--text-primary)] truncate">{label}</span>
        {status === 'detecting' && <Loader2 size={12} className="animate-spin text-[var(--text-tertiary)] shrink-0" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 mt-2 w-[300px] rounded-xl border overflow-hidden"
            style={{
              zIndex: 'var(--z-popover)',
              backgroundColor: 'color-mix(in srgb, var(--canvas) 92%, transparent)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-lifted)',
              backdropFilter: 'blur(14px)',
            }}
          >
            <div className="p-3 border-b border-[var(--border-hairline)]">
              <span className="eyebrow flex items-center justify-between mb-2">
                <span>Location · {statusLabel[status] ?? status}</span>
                <button onClick={() => setOpen(false)} className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]" aria-label="Close">
                  <X size={13} />
                </button>
              </span>
              <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)' }}>
                <Search size={13} className="text-[var(--text-tertiary)] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any city…"
                  className="bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] w-full"
                />
                {isFetching && <Loader2 size={13} className="animate-spin text-[var(--text-tertiary)] shrink-0" />}
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              <button
                onClick={() => { detectMyLocation(); setOpen(false); setQuery(''); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-[var(--surface-2)] transition-colors border-b border-[var(--border-hairline)]"
              >
                <LocateFixed size={15} className="text-[var(--accent-gold)] shrink-0" />
                <span className="text-sm text-[var(--text-primary)]">Use my current location</span>
                {(status === 'gps' || status === 'ip') && <Check size={14} className="ml-auto text-[var(--status-good)]" />}
              </button>

              {query.trim().length >= 2 && (
                <>
                  {results && results.length > 0 ? (
                    results.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => choose(c)}
                        className="w-full flex items-start gap-2.5 px-3 py-2.5 text-left hover:bg-[var(--surface-2)] transition-colors"
                      >
                        <MapPin size={14} className="text-[var(--text-tertiary)] mt-0.5 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-sm text-[var(--text-primary)] truncate">{c.name}</span>
                          <span className="block text-[11px] text-[var(--text-secondary)] truncate">
                            {[c.admin1, c.country].filter(Boolean).join(', ')}
                          </span>
                        </span>
                      </button>
                    ))
                  ) : !isFetching ? (
                    <p className="px-3 py-4 text-xs text-[var(--text-tertiary)] text-center">No cities found</p>
                  ) : null}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
