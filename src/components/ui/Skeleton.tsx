import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

type SkeletonVariant = 'line' | 'circle' | 'card' | 'pill' | 'block';

interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
}

const variantClasses: Record<SkeletonVariant, string> = {
  line:   'h-3 rounded',
  circle: 'rounded-full aspect-square',
  card:   'rounded-xl',
  pill:   'h-6 rounded-full',
  block:  'rounded-lg',
};

const Single = ({ variant = 'line', className }: { variant?: SkeletonVariant; className?: string }) => (
  <div
    className={cn(
      'relative overflow-hidden border',
      'bg-[var(--bg-subtle)] border-[var(--border-hairline)]',
      variantClasses[variant],
      className,
    )}
  >
    <motion.div
      animate={{ x: ['-100%', '100%'] }}
      transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
      className="absolute inset-0 bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--text-primary)_10%,transparent)] to-transparent"
    />
  </div>
);

export const Skeleton = ({ variant = 'line', className, count = 1 }: SkeletonProps) => {
  if (count === 1) return <Single variant={variant} className={className} />;
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: count }, (_, i) => (
        <Single key={i} variant={variant} className={className} />
      ))}
    </div>
  );
};

export const SkeletonCardGrid = ({ count = 6, className }: { count?: number; className?: string }) => (
  <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3', className)}>
    {Array.from({ length: count }, (_, i) => (
      <Skeleton key={i} variant="card" className="h-24" />
    ))}
  </div>
);

export const SkeletonText = ({ lines = 3, className }: { lines?: number; className?: string }) => (
  <div className={cn('flex flex-col gap-2', className)}>
    {Array.from({ length: lines }, (_, i) => (
      <Skeleton
        key={i}
        variant="line"
        className={i === lines - 1 ? 'w-2/3' : 'w-full'}
      />
    ))}
  </div>
);
