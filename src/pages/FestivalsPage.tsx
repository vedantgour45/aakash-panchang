import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageShell } from '../components/ui/PageShell';
import { Skeleton } from '../components/ui/Skeleton';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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

const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG  = ['January','February','March','April','May','June','July','August','September','October','November','December'];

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
      eyebrow="Festivals"
      subtitle="Sacred observances across traditions, month by month"
      maxWidth="7xl"
      rightSlot={
        <div
          className="flex items-center gap-2 px-2 py-1 rounded-full border"
          style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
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
      {/* Month rail — horizontal, replaces the cluttered sidebar */}
      <section className="relative -mx-2 px-2 mb-5">
        <span className="eyebrow flex items-center gap-1.5 mb-2"><Sparkles size={10} /> Browse the year</span>
        <div className="flex gap-1.5 overflow-x-auto pb-2 -mb-2 snap-x snap-mandatory">
          {MONTHS_SHORT.map((m, idx) => {
            const isActive = selectedMonth === idx;
            const isThisMonth = idx === today.getMonth() && year === today.getFullYear();
            return (
              <button
                key={m}
                onClick={() => setSelectedMonth(idx)}
                className={cn(
                  'snap-start shrink-0 px-4 py-2 rounded-lg border font-display text-sm transition-all duration-200 relative',
                  isActive
                    ? 'bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--text-on-accent)] shadow-[var(--shadow-md)]'
                    : 'bg-[var(--surface-1)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
                )}
                aria-current={isActive ? 'true' : undefined}
              >
                {m}
                {isThisMonth && !isActive && (
                  <span
                    className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: 'var(--accent-gold)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Category filter */}
      <section className="flex flex-wrap items-center gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'px-3.5 py-1.5 rounded-full border transition-all duration-200 font-medium text-xs',
              activeCategory === cat.id
                ? 'bg-[var(--text-primary)] text-[var(--text-on-accent)] border-[var(--text-primary)]'
                : 'bg-[var(--surface-1)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
            )}
          >
            {cat.label}
          </button>
        ))}
        <span className="ml-auto text-[10px] tracking-[0.2em] uppercase text-[var(--text-tertiary)] font-data">
          {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
        </span>
      </section>

      {/* Festival list — compact grid */}
      <div className="relative">
        <header className="flex items-center gap-3 mb-4">
          <CalendarIcon className="text-[var(--accent-gold)]" size={18} />
          <h2 className="font-display text-xl text-[var(--text-primary)] tracking-tight">{MONTHS_LONG[selectedMonth]} {year}</h2>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="card" className="h-20" />)}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filtered.length > 0 ? (
              <motion.div
                key={`${selectedMonth}-${year}-${activeCategory}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5"
              >
                {filtered.map((fest, idx) => {
                  const date = new Date(year, selectedMonth, fest.day);
                  const isToday = date.toDateString() === today.toDateString();
                  return (
                    <motion.article
                      key={fest.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.015, 0.25) }}
                      title={fest.description}
                      className={cn(
                        'group flex items-start gap-2.5 p-2.5 rounded-lg border transition-all',
                        'bg-[var(--surface-1)] border-[var(--border-hairline)]',
                        'hover:border-[color-mix(in_srgb,var(--accent-gold)_30%,transparent)] hover:bg-[var(--surface-2)]',
                      )}
                    >
                      <div
                        className={cn(
                          'flex flex-col items-center justify-center w-11 h-11 shrink-0 rounded-md border',
                          isToday
                            ? 'bg-[color-mix(in_srgb,var(--accent-gold)_18%,transparent)] border-[var(--accent-gold)]'
                            : 'bg-[var(--surface-2)] border-[var(--border-default)]',
                        )}
                      >
                        <span
                          className="font-display font-bold text-base leading-none"
                          style={{ color: isToday ? 'var(--accent-gold)' : 'var(--text-primary)' }}
                        >
                          {fest.day}
                        </span>
                        <span className="text-[8px] tracking-widest uppercase text-[var(--text-tertiary)] mt-0.5 font-data">
                          {MONTHS_SHORT[selectedMonth]}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-display tracking-tight text-[var(--text-primary)] leading-snug truncate group-hover:text-[var(--accent-warm)] transition-colors">
                          {fest.name}
                        </h3>
                        <p className="text-[11px] text-[var(--text-secondary)] leading-tight truncate mb-1">
                          {fest.description}
                        </p>
                        <CategoryBadge category={fest.category} />
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 opacity-70 text-center"
              >
                <CalendarIcon size={32} className="mb-3 opacity-40 text-[var(--text-tertiary)]" />
                <p className="font-display tracking-wider text-sm text-[var(--text-tertiary)]">
                  No festivals this month
                </p>
                <p className="text-xs text-[var(--text-tertiary)] mt-1">
                  Try another category or month
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </PageShell>
  );
};

export default FestivalsPage;
