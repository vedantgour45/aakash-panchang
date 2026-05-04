import { create } from 'zustand';

export type ViewMode = 'solar-system' | 'panchang' | 'calendar' | 'nakshatra' | 'festivals' | 'sky-tonight' | 'visualizer';

interface AppState {
  viewMode: ViewMode;
  isTransitioning: boolean;
  liveFeedOpen: boolean;
  setViewMode: (mode: ViewMode) => void;
  setTransitioning: (val: boolean) => void;
  toggleLiveFeed: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  viewMode: 'solar-system',
  isTransitioning: false,
  liveFeedOpen: false,
  setViewMode: (mode) => set({ viewMode: mode }),
  setTransitioning: (val) => set({ isTransitioning: val }),
  toggleLiveFeed: () => set((state) => ({ liveFeedOpen: !state.liveFeedOpen })),
}));
