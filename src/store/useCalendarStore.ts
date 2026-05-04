import { create } from 'zustand';

export type CalendarView = 'month' | 'tithi' | 'nakshatra' | 'year';

interface CalendarState {
  selectedDate: Date;
  viewMonth: number;
  viewYear: number;
  calendarView: CalendarView;
  dayDetailOpen: boolean;
  setSelectedDate: (date: Date) => void;
  setCalendarView: (view: CalendarView) => void;
  openDayDetail: (date: Date) => void;
  closeDayDetail: () => void;
  goToPrevMonth: () => void;
  goToNextMonth: () => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  selectedDate: new Date(),
  viewMonth: new Date().getMonth() + 1,
  viewYear: new Date().getFullYear(),
  calendarView: 'month',
  dayDetailOpen: false,
  setSelectedDate: (date) => set({ selectedDate: date }),
  setCalendarView: (view) => set({ calendarView: view }),
  openDayDetail: (date) => set({ selectedDate: date, dayDetailOpen: true }),
  closeDayDetail: () => set({ dayDetailOpen: false }),
  goToPrevMonth: () => set((state) => ({ 
    viewMonth: state.viewMonth === 1 ? 12 : state.viewMonth - 1,
    viewYear: state.viewMonth === 1 ? state.viewYear - 1 : state.viewYear
  })),
  goToNextMonth: () => set((state) => ({
    viewMonth: state.viewMonth === 12 ? 1 : state.viewMonth + 1,
    viewYear: state.viewMonth === 12 ? state.viewYear + 1 : state.viewYear
  })),
}));
