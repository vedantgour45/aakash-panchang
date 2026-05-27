import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface PageShellProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  rightSlot?: ReactNode;
  className?: string;
  innerClassName?: string;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '5xl' | '6xl' | '7xl' | 'full';
  children: ReactNode;
  scrollable?: boolean;
  hideHeader?: boolean;
}

const MAX_WIDTH: Record<NonNullable<PageShellProps['maxWidth']>, string> = {
  md:   'max-w-md',
  lg:   'max-w-lg',
  xl:   'max-w-xl',
  '2xl':'max-w-2xl',
  '5xl':'max-w-5xl',
  '6xl':'max-w-6xl',
  '7xl':'max-w-7xl',
  full: 'max-w-full',
};

export const PageShell = ({
  title,
  subtitle,
  eyebrow,
  rightSlot,
  className,
  innerClassName,
  maxWidth = '6xl',
  children,
  scrollable = true,
  hideHeader = false,
}: PageShellProps) => {
  return (
    <div
      className={cn(
        'relative w-full h-full min-h-screen flex flex-col page-shell px-4 md:px-6',
        scrollable ? 'overflow-y-auto' : 'overflow-hidden',
        className,
      )}
      style={{ position: 'relative', zIndex: 'var(--z-page)' }}
    >
      <div className={cn('mx-auto w-full', MAX_WIDTH[maxWidth])}>
        {!hideHeader && (
          <motion.header
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-[var(--border-default)]"
          >
            <div className="min-w-0">
              {eyebrow && <span className="eyebrow block mb-1.5">{eyebrow}</span>}
              <h1 className="font-display text-3xl md:text-4xl text-[var(--text-primary)] tracking-tight leading-[1.1]">
                {title}
              </h1>
              {subtitle && (
                <p className="font-body text-[var(--text-secondary)] text-sm mt-1.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
          </motion.header>
        )}

        <div className={cn(innerClassName)}>{children}</div>
      </div>
    </div>
  );
};
