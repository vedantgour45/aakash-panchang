import { NavLink } from 'react-router-dom';
import { GlassPanel } from '../ui/GlassPanel';
import { clsx } from 'clsx';
import { useAppStore } from '../../store/useAppStore';

const NAV_ITEMS = [
  { path: '/', label: 'COSMOS', id: 'solar-system' as const },
  { path: '/panchang', label: 'PANCHANG', id: 'panchang' as const },
  { path: '/visualizer', label: 'VISUALIZER', id: 'visualizer' as const },
  { path: '/calendar', label: 'CALENDAR', id: 'calendar' as const },
  { path: '/nakshatra', label: 'NAKSHATRA', id: 'nakshatra' as const },
  { path: '/festivals', label: 'FESTIVALS', id: 'festivals' as const },
  { path: '/sky-tonight', label: 'SKY TONIGHT', id: 'sky-tonight' as const },
];

export const NavPills = () => {
  const setViewMode = useAppStore(state => state.setViewMode);

  return (
    <GlassPanel className="flex items-center p-0.5 rounded-full bg-panel-bg/50 border-gold/20">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => setViewMode(item.id)}
          className={({ isActive }) => clsx(
            'px-4 py-1.5 rounded-full font-display text-xs tracking-widest transition-all duration-300 block',
            isActive
              ? 'bg-gold text-void font-bold shadow-[0_0_10px_rgba(230,195,135,0.6)]'
              : 'text-secondary hover:text-primary hover:bg-white/5'
          )}
        >
          {item.label}
        </NavLink>
      ))}
    </GlassPanel>
  );
};
