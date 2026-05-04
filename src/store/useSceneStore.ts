import { create } from 'zustand';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

/**
 * Bridges OrbitControls (inside Canvas) with the outer React tree (HUD buttons).
 */
interface SceneStore {
  controls: OrbitControlsImpl | null;
  setControls: (c: OrbitControlsImpl | null) => void;
}

export const useSceneStore = create<SceneStore>((set) => ({
  controls: null,
  setControls: (c) => set({ controls: c }),
}));
