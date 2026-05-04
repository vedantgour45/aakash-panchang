import { StandardCell } from './StandardCell';
import { useMonthlyCalendar } from '../../hooks/useAstrology';

export const StandardGrid = ({ year, month, selectedDay, onDaySelect }: { year: number, month: number, selectedDay: number | null, onDaySelect: (day: number) => void }) => {
  const { isLoading } = useMonthlyCalendar(month, year);
  
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  const cells: (number | null)[] = Array.from({ length: firstDayOfWeek }).fill(null) as null[];
  
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col pt-2 relative">
      {isLoading && (
        <div className="absolute top-0 right-0 py-1 px-3 bg-gold/10 border border-gold/20 rounded-full animate-pulse z-20">
          <span className="text-xs text-gold tracking-widest uppercase font-data">Syncing Events...</span>
        </div>
      )}

      <div className="grid grid-cols-7 mb-1">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((lbl) => (
          <div key={lbl} className="text-center font-display text-xs text-secondary tracking-widest opacity-60">
            {lbl}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 md:gap-2">
        {cells.map((day, idx) => {
          if (day === null) {
            return <StandardCell key={`empty-${idx}`} day={null} />;
          }

          return (
            <StandardCell
              key={day}
              day={day}
              isSelected={selectedDay === day}
              onClick={() => onDaySelect(day)}
              isToday={new Date().getFullYear() === year && new Date().getMonth() + 1 === month && new Date().getDate() === day}
            />
          );
        })}
      </div>
    </div>
  );
};
