import { useState } from 'react';
import { StandardGrid } from '../components/calendar/StandardGrid';
import { DayDetailPanel } from '../components/calendar/DayDetailPanel';
import { GlassPanel } from '../components/ui/GlassPanel';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayInfo, setSelectedDayInfo] = useState<{ day: number, month: number, year: number } | null>(null);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Close panel handler
  const closePanel = () => setSelectedDayInfo(null);

  // Month navigation display
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="relative w-full h-full min-h-screen overflow-y-auto flex flex-col pt-24 pb-8">
      <div className="max-w-5xl mx-auto w-full px-4">
        
        {/* Header Controls */}
        <div className="flex flex-col gap-6 justify-between items-center">
          <div className="flex flex-col">
            <h1 className="font-display text-3xl md:text-4xl text-gold mb-0.5">Panchang Grid</h1>
          </div>
          
          <GlassPanel className="flex items-center gap-3 px-4 py-1.5 rounded-full border border-gold/20">
            <button onClick={prevMonth} className="text-secondary hover:text-gold transition">
              <ChevronLeft size={18} />
            </button>
            <span className="font-display text-sm text-primary min-w-[160px] text-center">{monthName}</span>
            <button onClick={nextMonth} className="text-secondary hover:text-gold transition">
              <ChevronRight size={18} />
            </button>
          </GlassPanel>
        </div>

        {/* Central Component: The Astrological Timeline Grid */}
        <StandardGrid 
          year={currentDate.getFullYear()} 
          month={currentDate.getMonth() + 1} 
          selectedDay={selectedDayInfo?.month === currentDate.getMonth() + 1 ? selectedDayInfo.day : null}
          onDaySelect={(day) => setSelectedDayInfo({ day, month: currentDate.getMonth() + 1, year: currentDate.getFullYear() })}
        />
        
      </div>

      {/* Slide-Up Panel */}
      {selectedDayInfo && (
        <DayDetailPanel 
          isOpen={!!selectedDayInfo} 
          date={new Date(selectedDayInfo.year, selectedDayInfo.month - 1, selectedDayInfo.day)} 
          onClose={closePanel} 
        />
      )}
    </div>
  );
};

export default CalendarPage;
