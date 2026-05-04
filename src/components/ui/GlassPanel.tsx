import React from 'react';
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassPanelProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'gold' | 'alert';
  children: React.ReactNode;
}

const panelVariants: Variants = {
  hidden: { scale: 0.96, opacity: 0, y: 8 },
  visible: { 
    scale: 1, 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 26 } 
  },
  exit: { 
    scale: 0.96, 
    opacity: 0, 
    y: 8,
    transition: { duration: 0.18 } 
  },
};

export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const baseClasses = "rounded-[var(--radius-lg)] shadow-[var(--glass-shadow)] backdrop-blur-[16px]";
    
    const variantClasses = {
      default: "bg-[var(--glass-bg)] border border-[var(--glass-border)]",
      gold: "bg-[var(--glass-bg)] border border-[rgba(200,168,75,0.35)]",
      alert: "bg-[var(--glass-bg)] border border-[rgba(200,32,32,0.4)]",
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
  }
);
GlassPanel.displayName = 'GlassPanel';
