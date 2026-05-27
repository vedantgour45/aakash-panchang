import { Volume2, VolumeX } from 'lucide-react';
import { useSoundStore } from '../../store/useSoundStore';
import { sound } from '../../lib/sound';

export const SoundToggle = () => {
  const muted = useSoundStore((s) => s.muted);
  const toggle = useSoundStore((s) => s.toggle);

  const onClick = () => {
    // This click is a user gesture — safe to start/resume audio here.
    sound.resume();
    sound.setMuted(!muted);
    if (muted) sound.startAmbient(); // we are unmuting
    toggle();
  };

  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-9 h-9 rounded-full border transition-colors"
      style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-sm)' }}
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      title={muted ? 'Unmute' : 'Mute'}
    >
      {muted
        ? <VolumeX size={15} className="text-[var(--text-tertiary)]" />
        : <Volume2 size={15} className="text-[var(--accent-gold)]" />}
    </button>
  );
};
