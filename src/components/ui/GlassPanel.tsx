import React from 'react';
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion';
import { cn } from '../../lib/utils';

interface GlassPanelProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'gold' | 'alert' | 'flat';
  children: React.ReactNode;
}

const panelVariants: Variants = {
  hidden:  { scale: 0.97, opacity: 0, y: 6 },
  visible: { scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 26 } },
  exit:    { scale: 0.97, opacity: 0, y: 6, transition: { duration: 0.18 } },
};

/**
 * The panel adapts to the active theme via CSS tokens:
 * - On the paper theme it renders as a soft cream card with a hairline ink border.
 * - On the cosmos theme (data-theme="cosmos") it becomes the original gold-bordered glass.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const baseClasses = 'rounded-[var(--radius-lg)]';

    const variantClasses: Record<NonNullable<GlassPanelProps['variant']>, string> = {
      default: 'bg-[var(--glass-bg)] border border-[var(--glass-border)] shadow-[var(--glass-shadow)] backdrop-blur-[var(--glass-blur,0px)]',
      gold:    'bg-[var(--glass-bg)] border border-[color-mix(in_srgb,var(--accent-gold)_45%,transparent)] shadow-[var(--glass-shadow)] backdrop-blur-[var(--glass-blur,0px)]',
      alert:   'bg-[var(--glass-bg)] border border-[color-mix(in_srgb,var(--status-bad)_45%,transparent)] shadow-[var(--glass-shadow)] backdrop-blur-[var(--glass-blur,0px)]',
      flat:    'bg-[var(--bg-subtle)] border border-[var(--border-hairline)]',
    };

    return (
      <motion.div
        ref={ref}
        variants={panelVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={cn(baseClasses, variantClasses[variant], className)}
        {...props}
      >
        {children}
      </motion.div>
    );
  },
);
GlassPanel.displayName = 'GlassPanel';
