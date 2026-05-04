import { GlassPanel } from '../ui/GlassPanel';
import { motion } from 'framer-motion';

const MOCK_FEED = [
  {
    id: '1',
    icon: '🌕',
    text: `Lunar Phase: 82% Waxing Gibbous. Current mansion: Pushya Nakshatra.`,
  },
  {
    id: '2',
    icon: '☀️',
    text: `Solar Wind at 342 km/s. Geomagnetic field is currently QUIET.`,
  },
  {
    id: '3',
    icon: '🛰️',
    text: `ISS Position: Lat 12.5° N, Lng 77.6° E. Directly over Bengaluru.`,
  },
  {
    id: '4',
    icon: '☄️',
    text: `Near Earth Object '2024 BX1' approaching within 1.2M km tonight.`,
  }
];

export const LiveFeedDrawer = () => {
  return (
    <GlassPanel className="p-4 w-72 h-48 overflow-hidden opacity-80 hover:opacity-100 transition-opacity">
      <h3 className="font-display text-base tracking-widest text-gold mb-3 flex items-center justify-between">
        LIVE FEED
        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
      </h3>
      <motion.div 
        className="flex flex-col gap-3 font-data text-xs"
        initial="hidden"
        animate="visible"
        variants={{
          visible: { transition: { staggerChildren: 0.12 } }
        }}
      >
        {MOCK_FEED.map((item) => (
          <motion.div 
            key={item.id}
            className="flex items-start gap-2 text-secondary"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
            }}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="leading-tight">{item.text}</span>
          </motion.div>
        ))}
      </motion.div>
    </GlassPanel>
  );
};
