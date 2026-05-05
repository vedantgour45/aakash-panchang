import { useMemo } from 'react';
import { StandardCell, type DayMeta } from './StandardCell';
import { useMonthlyCalendar } from '../../hooks/useAstrology';

interface StandardGridProps {
  year: number;
  month: number;
  selectedDay: number | null;
  onDaySelect: (day: number) => void;
}

export const StandardGrid = ({ year, month, selectedDay, onDaySelect }: StandardGridProps) => {
  const { data: monthly, isLoading, isError } = useMonthlyCalendar(month, year);

  const dayMetas = useMemo(() => {
    const map = new Map<number, DayMeta>();
    if (monthly) {
      for (const d of monthly) {
        map.set(d.date.getDate(), {
          tithi: d.tithi,
          nakshatra: d.nakshatra,
          yoga: d.yoga,
          karana: d.karana,
          festivals: d.festivals,
        });
      }
    }
    return map;
  }, [monthly]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  const cells: (number | null)[] = Array.from({ length: firstDayOfWeek }).fill(null) as null[];
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  // Pad to a complete week so the grid is rectangular
  while (cells.length % 7 !== 0) cells.push(null);
  const rowCount = cells.length / 7;

  const todayInfo = (() => {
    const t = new Date();
    return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
  })();

  return (
    <div className="w-full flex flex-col flex-1 min-h-0">
      {/* Status row */}
      <div className="flex items-center justify-between mb-1 shrink-0 min-h-[20px]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--text-tertiary)] font-data tracking-widest uppercase">
          <span className="flex items-center gap-1.5"><span className="text-[var(--accent-gold)]">★</span> Festival</span>
          <span className="flex items-center gap-1.5"><span style={{ color: 'var(--color-purnima)' }}>●</span> Purnima</span>
          <span className="flex items-center gap-1.5"><span className="text-[var(--text-secondary)]">○</span> Amavasya</span>
          <span className="flex items-center gap-1.5"><span style={{ color: 'var(--color-ekadashi)' }}>◓</span> Ekadashi</span>
        </div>
        {isLoading && (
          <span className="text-[10px] tracking-widest uppercase font-data text-[var(--accent-gold)] animate-pulse">Syncing…</span>
        )}
        {isError && (
          <span className="text-[10px] tracking-widest uppercase font-data text-[var(--status-bad)]">Sync failed</span>
        )}
      </div>

      {/* Day-of-week header */}
      <div className="grid grid-cols-7 mb-1 shrink-0">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((lbl) => (
          <div key={lbl} className="text-center font-display text-[10px] text-[var(--text-tertiary)] tracking-widest opacity-80 py-1">
            {lbl}
          </div>
        ))}
      </div>

      {/* Cells — fill remaining height */}
      <div
        className="grid grid-cols-7 gap-1 md:gap-1.5 flex-1 min-h-0"
        style={{ gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))` }}
      >
        {cells.map((day, idx) => {
          if (day === null) {
            return <StandardCell key={`empty-${idx}`} day={null} />;
          }
          return (
            <StandardCell
              key={day}
              day={day}
              meta={dayMetas.get(day)}
              isSelected={selectedDay === day}
              onClick={() => onDaySelect(day)}
              isToday={todayInfo.y === year && todayInfo.m === month && todayInfo.d === day}
            />
          );
        })}
      </div>
    </div>
  );
};
