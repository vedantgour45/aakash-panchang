import { motion } from 'framer-motion';

interface PageLoaderProps {
  title?: string;
  subtitle?: string;
  fullscreen?: boolean;
}

export const PageLoader = ({
  title = 'Aligning the cosmos',
  subtitle,
  fullscreen = false,
}: PageLoaderProps) => {
  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none'
          : 'flex flex-col items-center justify-center w-full min-h-[40vh] py-12'
      }
      style={
        fullscreen
          ? { backgroundColor: 'color-mix(in srgb, var(--bg-body) 85%, transparent)' }
          : undefined
      }
    >
      <div className="relative flex items-center justify-center">
        <motion.div
          className="w-20 h-20 rounded-full border border-[var(--accent-gold)]/25"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute w-20 h-20 rounded-full border-t border-[var(--accent-gold)]"
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-12 h-12 rounded-full border border-[var(--accent-gold)]/40"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div
          className="absolute w-2.5 h-2.5 rounded-full"
          style={{
            backgroundColor: 'var(--accent-gold)',
            boxShadow: '0 0 16px 3px var(--accent-gold)',
          }}
        />
      </div>

      <div className="mt-6 flex flex-col items-center gap-1">
        <p className="font-display text-[var(--accent-gold)] tracking-[0.2em] text-sm uppercase">{title}</p>
        {subtitle && (
          <p className="font-body text-[var(--text-secondary)] text-xs">{subtitle}</p>
        )}
      </div>
    </div>
  );
};
