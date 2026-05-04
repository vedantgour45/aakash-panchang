import { cn } from '../../lib/utils';

interface PanchangChipProps {
  label: string;
  value: string;
  accent?: string;
  className?: string;
}

export const PanchangChip = ({ label, value, accent, className }: PanchangChipProps) => {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10',
      className
    )}>
      <span className="text-xs uppercase tracking-widest text-secondary font-data opacity-60">{label}</span>
      <span className={cn(
        'text-xs font-display tracking-wider mt-0.5',
        accent || 'text-primary'
      )}>{value}</span>
    </div>
  );
};
