import { useState, useRef, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  width?: string;
}

export const Tooltip = ({ content, children, position = 'top', className, width = 'auto' }: TooltipProps) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const positionClasses = {
    top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left:   'right-full top-1/2 -translate-y-1/2 mr-2',
    right:  'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      ref={ref}
      className="relative inline-block w-full"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          style={{ width, maxWidth: 'min(280px, 90vw)' }}
          className={cn(
            'absolute z-50 px-3 py-2 rounded-lg text-xs font-data',
            'bg-void/95 border border-gold/20 text-primary backdrop-blur-md shadow-2xl',
            'pointer-events-none',
            positionClasses[position],
            className,
          )}
          role="tooltip"
        >
          {content}
        </div>
      )}
    </div>
  );
};
