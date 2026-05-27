import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { StandardGrid } from '../components/calendar/StandardGrid';
import { DayDetailPanel } from '../components/calendar/DayDetailPanel';
import { cn } from '../lib/utils';

export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayInfo, setSelectedDayInfo] = useState<{ day: number; month: number; year: number } | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedDayInfo) return;
      if (e.key === 'ArrowLeft')  { setDirection(-1); setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1)); }
      if (e.key === 'ArrowRight') { setDirection(1);  setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedDayInfo]);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const navBtn = 'p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:bg-[var(--bg-subtle)] transition-colors';

  return (
    <>
      <div
        className="relative w-full h-[100dvh] flex flex-col page-shell px-4 md:px-6 overflow-y-auto"
        style={{ position: 'relative', zIndex: 'var(--z-page)' }}
      >
        <div className="max-w-7xl mx-auto w-full flex flex-col flex-1 min-h-0 relative">
          <header className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--border-default)] shrink-0">
            <div>
              <span className="eyebrow flex items-center gap-1.5 mb-1.5">
                <Sparkles size={10} /> Lunar grid
              </span>
              <h1 className="font-display text-3xl md:text-4xl text-[var(--text-primary)] tracking-tight leading-[1.1]">
                Calendar
              </h1>
              <p className="font-body text-[var(--text-secondary)] text-sm mt-1.5">
                Tithi · Nakshatra · Festivals — tap any day for the full reading.
              </p>
            </div>
            <div
              className="flex items-center gap-2 px-2 py-1 rounded-full border"
              style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
            >
              <button
                onClick={() => { setDirection(-1); setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)); }}
                className={navBtn}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="font-display text-sm text-[var(--text-primary)] min-w-[160px] text-center">{monthName}</span>
              <button
                onClick={() => { setDirection(1); setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)); }}
                className={navBtn}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => { setDirection(1); setCurrentDate(new Date()); }}
                className={cn(
                  'ml-1 px-3 py-1 rounded-full text-[10px] font-display tracking-widest uppercase transition-colors',
                  'bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_35%,transparent)] text-[var(--accent-gold)] hover:bg-[color-mix(in_srgb,var(--accent-gold)_25%,transparent)]',
                )}
              >
                Today
              </button>
            </div>
          </header>

          <motion.div
            key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
            initial={{ opacity: 0, x: 24 * direction }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <StandardGrid
              year={currentDate.getFullYear()}
              month={currentDate.getMonth() + 1}
              selectedDay={selectedDayInfo?.month === currentDate.getMonth() + 1 ? selectedDayInfo.day : null}
              onDaySelect={(day) =>
                setSelectedDayInfo({ day, month: currentDate.getMonth() + 1, year: currentDate.getFullYear() })
              }
            />
          </motion.div>
        </div>
      </div>

      {selectedDayInfo && (
        <DayDetailPanel
          isOpen={!!selectedDayInfo}
          date={new Date(selectedDayInfo.year, selectedDayInfo.month - 1, selectedDayInfo.day)}
          onClose={() => setSelectedDayInfo(null)}
        />
      )}
    </>
  );
};

export default CalendarPage;
