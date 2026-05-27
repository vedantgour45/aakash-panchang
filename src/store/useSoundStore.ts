import { create } from 'zustand';

const KEY = 'akash-muted';

const initialMuted = (() => {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
})();

interface SoundState {
  muted: boolean;
  toggle: () => void;
}

export const useSoundStore = create<SoundState>((set) => ({
  muted: initialMuted,
  toggle: () =>
    set((s) => {
      const muted = !s.muted;
      try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* ignore */ }
      return { muted };
    }),
}));
