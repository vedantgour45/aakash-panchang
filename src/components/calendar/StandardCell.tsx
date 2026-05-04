import { clsx } from 'clsx';

export interface StandardCellProps {
  day: number | null;
  isToday?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
}

export const StandardCell = ({ 
  day, 
  isToday = false, 
  isSelected = false, 
  onClick
}: StandardCellProps) => {
  if (!day) {
    return <div className="aspect-square opacity-0 pointer-events-none" />;
  }

  return (
    <div
      onClick={onClick}
      className={clsx(
        "aspect-square relative flex flex-col items-center justify-center cursor-pointer transition-all duration-300 rounded-xl group overflow-hidden",
        isToday ? "border-2 border-gold font-bold bg-gold/10" : "border border-white/5",
        isSelected ? "bg-white/10" : "bg-panel-bg/60 backdrop-blur-md hover:bg-white/10",
      )}
    >
      <span className={clsx(
        "text-base sm:text-lg font-display relative z-10",
        isToday ? "text-gold" : "text-primary group-hover:text-white"
      )}>
        {day}
      </span>
    </div>
  );
};
