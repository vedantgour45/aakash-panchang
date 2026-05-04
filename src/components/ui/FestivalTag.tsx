import { cn } from '../../lib/utils';

interface FestivalTagProps {
  name: string;
  type: string;
  className?: string;
}

const typeColors: Record<string, string> = {
  diwali: 'bg-diwali/20 text-diwali border-diwali/30',
  holi: 'bg-holi/20 text-holi border-holi/30',
  navratri: 'bg-navratri/20 text-navratri border-navratri/30',
  eid: 'bg-eid/20 text-eid border-eid/30',
  christmas: 'bg-christmas/20 text-christmas border-christmas/30',
  national: 'bg-national/20 text-national border-national/30',
  astronomical: 'bg-astronomical/20 text-astronomical border-astronomical/30',
  other: 'bg-white/10 text-secondary border-white/20',
};

export const FestivalTag = ({ name, type, className }: FestivalTagProps) => {
  const colorClass = typeColors[type] || typeColors.other;
  
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-base uppercase tracking-widest border font-data',
      colorClass,
      className
    )}>
      {name}
    </span>
  );
};
