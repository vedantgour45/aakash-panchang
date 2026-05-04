import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface CountdownTimerProps {
  targetDate: Date;
  label?: string;
  className?: string;
}

export const CountdownTimer = ({ targetDate, label, className }: CountdownTimerProps) => {
  const [remaining, setRemaining] = useState<string>('');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        setRemaining('Now');
        clearInterval(interval);
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setRemaining(`${hours}h ${minutes}m ${seconds}s`);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {label && <span className="text-xs uppercase tracking-widest text-secondary font-data">{label}</span>}
      <span className="text-sm font-data text-gold tracking-wider">{remaining}</span>
    </div>
  );
};
