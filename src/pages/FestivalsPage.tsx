import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageShell } from '../components/ui/PageShell';
import { Skeleton } from '../components/ui/Skeleton';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMonthlyCalendar } from '../hooks/useAstrology';
import { useIslamicHolidays } from '../hooks/useIslamic';
import { resolveCivicHolidaysForMonth } from '../data/civicHolidays';
import type { FestivalCategory } from '../types/festival';
import { cn } from '../lib/utils';

interface CombinedFestival {
  id: string;
  name: string;
  category: FestivalCategory;
  day: number;
  description: string;
  source: 'panchang' | 'aladhan' | 'civic';
}

const CATEGORIES: { id: FestivalCategory | 'all'; label: string }[] = [
  { id: 'all',       label: 'All' },
  { id: 'hindu',     label: 'Hindu' },
  { id: 'islamic',   label: 'Islamic' },
  { id: 'christian', label: 'Christian' },
  { id: 'sikh',      label: 'Sikh' },
  { id: 'national',  label: 'National' },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const formatDaysUntil = (target: Date): string => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const t = new Date(target);
  t.setHours(0, 0, 0, 0);
  const diff = Math.round((t.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 0)   return `In ${diff} day${diff === 1 ? '' : 's'}`;
  if (diff === -1) return 'Yesterday';
  return `${Math.abs(diff)} days ago`;
};

export const FestivalsPage = () => {
  const today = new Date();
  const [activeCategory, setActiveCategory] = useState<FestivalCategory | 'all'>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [year, setYear] = useState<number>(today.getFullYear());

  const { data: monthly, isLoading: hinduLoading } = useMonthlyCalendar(selectedMonth + 1, year);
  const { data: islamic, isLoading: islamicLoading } = useIslamicHolidays(year, selectedMonth + 1);

  const combined: CombinedFestival[] = useMemo(() => {
    const list: CombinedFestival[] = [];

    if (monthly) {
      for (const day of monthly) {
        for (const fest of day.festivals) {
          list.push({
            id: `hindu-${fest}-${day.date.getDate()}`,
            name: fest,
            category: 'hindu',
            day: day.date.getDate(),
            description: `${day.tithi} · ${day.nakshatra}`,
            source: 'panchang',
          });
        }
      }
    }

    if (islamic) {
      for (const h of islamic) {
        list.push({
          id: `islamic-${h.name}-${h.gregorianDay}`,
          name: h.name,
          category: 'islamic',
          day: h.gregorianDay,
          description: `${h.hijriDay} ${h.hijriMonth} ${h.hijriYear} AH`,
          source: 'aladhan',
        });
      }
    }

    for (const h of resolveCivicHolidaysForMonth(year, selectedMonth + 1)) {
      list.push({
        id: `civic-${h.id}-${year}`,
        name: h.name,
        category: h.category,
        day: h.date.getDate(),
        description: h.description,
        source: 'civic',
      });
    }

    const seen = new Map<string, CombinedFestival>();
    for (const item of list) {
      const key = `${item.name.toLowerCase()}::${item.day}`;
      if (!seen.has(key)) seen.set(key, item);
    }

    return [...seen.values()].sort((a, b) => a.day - b.day);
  }, [monthly, islamic, year, selectedMonth]);

  const filtered = activeCategory === 'all' ? combined : combined.filter((f) => f.category === activeCategory);
  const isLoading = hinduLoading || islamicLoading;

  return (
    <PageShell
      title="Cosmic Timeline"
      subtitle="Sacred observances by month"
      maxWidth="7xl"
      rightSlot={
        <div
          className="flex items-center gap-2 px-2 py-1 rounded-full border"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
        >
          <button onClick={() => setYear((y) => y - 1)} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition" aria-label="Previous year">
            <ChevronLeft size={16} />
          </button>
          <span className="font-display text-sm text-[var(--text-primary)] min-w-[3.5ch] text-center">{year}</span>
          <button onClick={() => setYear((y) => y + 1)} className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition" aria-label="Next year">
            <ChevronRight size={16} />
          </button>
        </div>
      }
    >
      <div className="flex flex-wrap gap-2 mb-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'px-3 py-1 rounded-full border transition-all duration-200 font-display tracking-wider text-xs',
              activeCategory === cat.id
                ? 'bg-[var(--accent-gold)] text-[var(--text-on-accent)] border-[var(--accent-gold)]'
                : 'bg-[var(--bg-card)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex gap-4">
        <aside className="w-28 shrink-0 flex flex-col gap-1 max-h-[70vh] overflow-y-auto pr-1">
          {MONTHS.map((m, idx) => (
            <button
              key={m}
              onClick={() => setSelectedMonth(idx)}
              className={cn(
                'px-3 py-2 rounded-md border transition-all duration-200 font-display text-sm text-left',
                selectedMonth === idx
                  ? 'bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border-[color-mix(in_srgb,var(--accent-gold)_40%,transparent)] text-[var(--accent-gold)]'
                  : 'bg-[var(--bg-card)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
              )}
            >
              {m}
            </button>
          ))}
        </aside>

        <div
          className="flex-1 min-w-0 rounded-lg border p-4 flex flex-col"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
        >
          <header className="flex items-center gap-3 mb-4 pb-3 border-b border-[var(--border-default)] shrink-0">
            <CalendarIcon className="text-[var(--accent-gold)]" size={18} />
            <h2 className="font-display text-lg text-[var(--text-primary)] tracking-tight">{MONTHS[selectedMonth]} {year}</h2>
            <span className="text-xs text-[var(--text-tertiary)] ml-auto font-data">{filtered.length} events</span>
          </header>

          <div className="flex-1 overflow-y-auto pr-1">
            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="card" className="h-24" />)}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {filtered.length > 0 ? (
                  <motion.div
                    key={`${selectedMonth}-${year}-${activeCategory}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
                  >
                    {filtered.map((fest, idx) => {
                      const date = new Date(year, selectedMonth, fest.day);
                      const countdown = formatDaysUntil(date);
                      return (
                        <motion.article
                          key={fest.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          className="group flex flex-col p-3 rounded-md border bg-[var(--bg-elevated)] border-[var(--border-hairline)] hover:border-[color-mix(in_srgb,var(--accent-gold)_30%,transparent)] hover:shadow-[var(--shadow-md)] transition-all"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className="w-9 h-9 rounded-md flex items-center justify-center font-display border"
                              style={{
                                backgroundColor: 'var(--bg-subtle)',
                                borderColor: 'var(--border-default)',
                                color: 'var(--accent-gold)',
                              }}
                            >
                              <span className="text-sm font-bold">{fest.day}</span>
                            </div>
                            <CategoryBadge category={fest.category} />
                            <span className="ml-auto text-[10px] text-[var(--text-tertiary)] tracking-wider uppercase font-data">{countdown}</span>
                          </div>
                          <h3 className="text-sm font-display tracking-tight text-[var(--text-primary)] mb-1 leading-tight group-hover:text-[var(--accent-warm)] transition-colors">{fest.name}</h3>
                          <p className="text-xs text-[var(--text-secondary)] leading-snug flex-1">{fest.description}</p>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 opacity-60 text-center"
                  >
                    <CalendarIcon size={32} className="mb-2 opacity-40 text-[var(--text-tertiary)]" />
                    <p className="font-display tracking-wider text-sm text-[var(--text-tertiary)]">No festivals this month</p>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
};

export default FestivalsPage;
