import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StandardGrid } from '../components/calendar/StandardGrid';
import { DayDetailPanel } from '../components/calendar/DayDetailPanel';
import { cn } from '../lib/utils';

export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayInfo, setSelectedDayInfo] = useState<{ day: number; month: number; year: number } | null>(null);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const navBtn = 'p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:bg-[var(--bg-subtle)] transition-colors';

  return (
    <>
      <div
        className="relative w-full h-[100dvh] flex flex-col page-shell px-4 md:px-6"
        style={{ position: 'relative', zIndex: 2 }}
      >
        <div className="max-w-7xl mx-auto w-full flex flex-col flex-1 min-h-0">
          {/* Header */}
          <header className="flex flex-wrap items-end justify-between gap-4 mb-4 pb-3 border-b border-[var(--border-default)] shrink-0">
            <div>
              <h1 className="font-display text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight leading-tight">Panchang Grid</h1>
              <p className="font-body text-[var(--text-secondary)] text-sm mt-1">Lunar calendar — Tithi · Nakshatra · Festivals</p>
            </div>
            <div
              className="flex items-center gap-2 px-2 py-1 rounded-full border"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
            >
              <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className={navBtn} aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>
              <span className="font-display text-sm text-[var(--text-primary)] min-w-[160px] text-center">{monthName}</span>
              <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className={navBtn} aria-label="Next month">
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className={cn(
                  'ml-1 px-3 py-1 rounded-full text-[10px] font-display tracking-widest uppercase transition-colors',
                  'bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_35%,transparent)] text-[var(--accent-gold)] hover:bg-[color-mix(in_srgb,var(--accent-gold)_25%,transparent)]'
                )}
              >
                Today
              </button>
            </div>
          </header>

          {/* Grid takes the remaining viewport */}
          <div className="flex-1 min-h-0 flex flex-col">
            <StandardGrid
              year={currentDate.getFullYear()}
              month={currentDate.getMonth() + 1}
              selectedDay={selectedDayInfo?.month === currentDate.getMonth() + 1 ? selectedDayInfo.day : null}
              onDaySelect={(day) =>
                setSelectedDayInfo({ day, month: currentDate.getMonth() + 1, year: currentDate.getFullYear() })
              }
            />
          </div>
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
