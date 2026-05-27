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
          style={{
            width,
            maxWidth: 'min(280px, 90vw)',
            zIndex: 'var(--z-popover)',
            backgroundColor: 'color-mix(in srgb, var(--canvas) 92%, transparent)',
            borderColor: 'color-mix(in srgb, var(--accent-gold) 22%, transparent)',
            color: 'var(--text-primary)',
            backdropFilter: 'blur(14px)',
            boxShadow: 'var(--shadow-lifted)',
          }}
          className={cn(
            'absolute px-3 py-2 rounded-lg text-xs font-data border pointer-events-none',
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
