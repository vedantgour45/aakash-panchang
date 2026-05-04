import { create } from 'zustand';

interface PanchangData {
  tithiName: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  varam: string;
  paksha: 'Shukla' | 'Krishna';
  ritu: string;
}

interface PanchangStore {
  liveData: PanchangData | null;
  isLoading: boolean;
  setLiveData: (data: PanchangData) => void;
  setLoading: (loading: boolean) => void;
}

export const usePanchangStore = create<PanchangStore>((set) => ({
  liveData: null,
  isLoading: true,
  setLiveData: (data) => set({ liveData: data, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
