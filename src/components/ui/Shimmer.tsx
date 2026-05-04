import { motion } from 'framer-motion';
import { clsx } from 'clsx';

export const Shimmer = ({ className }: { className?: string }) => {
  return (
    <div className={clsx("relative overflow-hidden bg-white/5 rounded", className)}>
      <motion.div
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: 'linear',
        }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />
    </div>
  );
};
