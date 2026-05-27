import { useEffect } from 'react';
import { useSoundStore } from '../store/useSoundStore';
import { useSolarSystemStore } from '../store/useSolarSystemStore';
import { sound } from '../lib/sound';

/**
 * Non-visual audio controller. Mounted on the landing (cosmos) page so the
 * ambient drone is scoped to the hero scene. Starts/stops the drone with the
 * mute setting, resumes the AudioContext on the first user gesture (autoplay
 * policy), and plays a chime whenever a planet is selected.
 */
export const SoundEffects = () => {
  const muted = useSoundStore((s) => s.muted);

  // Ambient lifecycle — tied to this component's mount + the mute flag.
  useEffect(() => {
    if (!muted) sound.startAmbient();
    else sound.stopAmbient();
    return () => sound.stopAmbient();
  }, [muted]);

  // Resume audio on the first user gesture (covers wheel/click/touch/key).
  useEffect(() => {
    const onGesture = () => {
      sound.resume();
      if (!useSoundStore.getState().muted) sound.startAmbient();
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('wheel', onGesture);
      window.removeEventListener('touchstart', onGesture);
    };
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);
    window.addEventListener('wheel', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('wheel', onGesture);
      window.removeEventListener('touchstart', onGesture);
    };
  }, []);

  // Chime on planet selection.
  useEffect(() => {
    const unsub = useSolarSystemStore.subscribe((state, prev) => {
      if (state.selectedPlanet && state.selectedPlanet !== prev.selectedPlanet) {
        sound.playSelect();
      }
    });
    return unsub;
  }, []);

  return null;
};
