import { useMemo } from 'react';
import { GlassPanel } from '../ui/GlassPanel';
import { Skeleton } from '../ui/Skeleton';
import { motion } from 'framer-motion';
import { useMoonPhase } from '../../hooks/useMoonPhase';
import { useKpIndex, useSolarWind } from '../../hooks/useSpaceWeather';
import { useISSPosition } from '../../hooks/useISS';
import { useNEOs } from '../../hooks/useNasa';
import { usePanchang } from '../../hooks/useAstrology';

export const LiveFeedDrawer = () => {
  const moon = useMoonPhase();
  const { data: panchang } = usePanchang();
  const { data: kp } = useKpIndex();
  const { data: wind } = useSolarWind();
  const { data: iss } = useISSPosition();
  const { data: neos } = useNEOs();

  const items = useMemo(() => {
    const list: { id: string; icon: string; text: string }[] = [];

    list.push({
      id: 'moon',
      icon: moon.emoji,
      text: `Moon: ${moon.phaseName}, ${Math.round(moon.illumination)}% illuminated.${
        panchang?.core.nakshatra.name ? ` Mansion: ${panchang.core.nakshatra.name}.` : ''
      }`,
    });

    const latestKp = kp?.[kp.length - 1];
    if (wind || latestKp) {
      const speedTxt = wind && wind.speed > 0 ? `${Math.round(wind.speed)} km/s` : '—';
      const kpTxt = latestKp ? `${latestKp.kp.toFixed(1)} (${latestKp.status})` : '—';
      list.push({
        id: 'sun',
        icon: '☀️',
        text: `Solar wind ${speedTxt}; geomagnetic Kp ${kpTxt}.`,
      });
    }

    if (iss) {
      list.push({
        id: 'iss',
        icon: '🛰️',
        text: `ISS at ${iss.latitude.toFixed(1)}° ${iss.latitude >= 0 ? 'N' : 'S'}, ${iss.longitude.toFixed(1)}° ${iss.longitude >= 0 ? 'E' : 'W'}.`,
      });
    }

    if (neos && neos.length > 0) {
      const nearest = neos.reduce((min, n) => (n.missDistance < min.missDistance ? n : min), neos[0]);
      list.push({
        id: 'neo',
        icon: '☄️',
        text: `Near-Earth: ${nearest.name} approaching within ${(nearest.missDistance / 1_000_000).toFixed(2)} M km.`,
      });
    }

    return list;
  }, [moon, panchang, kp, wind, iss, neos]);

  return (
    <GlassPanel className="p-4 w-72 h-48 overflow-hidden opacity-90 hover:opacity-100 transition-opacity">
      <h3 className="font-display text-base tracking-widest text-gold mb-3 flex items-center justify-between">
        Live Feed
        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
      </h3>
      <motion.div
        className="flex flex-col gap-3 font-data text-xs"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
      >
        {items.length === 0
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} variant="line" className="h-4" />)
          : items.map((item) => (
              <motion.div
                key={item.id}
                className="flex items-start gap-2 text-secondary"
                variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="leading-tight">{item.text}</span>
              </motion.div>
            ))}
      </motion.div>
    </GlassPanel>
  );
};
