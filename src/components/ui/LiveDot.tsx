import { cn } from '../../lib/utils';

interface LiveDotProps {
  size?: number;
  className?: string;
}

export const LiveDot = ({ size = 8, className }: LiveDotProps) => {
  return (
    <span
      className={cn('inline-block rounded-full bg-saffron animate-pulse', className)}
      style={{ width: size, height: size }}
      aria-label="Live"
    />
  );
};
