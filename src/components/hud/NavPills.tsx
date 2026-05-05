import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import { useAppStore } from '../../store/useAppStore';

const NAV_ITEMS = [
  { path: '/',            label: 'Cosmos',     id: 'solar-system' as const },
  { path: '/panchang',    label: 'Panchang',   id: 'panchang' as const },
  { path: '/visualizer',  label: 'Visualizer', id: 'visualizer' as const },
  { path: '/calendar',    label: 'Calendar',   id: 'calendar' as const },
  { path: '/nakshatra',   label: 'Nakshatra',  id: 'nakshatra' as const },
  { path: '/festivals',   label: 'Festivals',  id: 'festivals' as const },
  { path: '/sky-tonight', label: 'Sky Tonight',id: 'sky-tonight' as const },
];

export const NavPills = () => {
  const setViewMode = useAppStore(state => state.setViewMode);

  return (
    <nav
      className="flex items-center p-1 rounded-full border"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-card) 85%, transparent)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          onClick={() => setViewMode(item.id)}
          className={({ isActive }) =>
            clsx(
              'px-3.5 py-1.5 rounded-full font-display text-xs tracking-tight transition-all duration-200 block whitespace-nowrap',
              isActive
                ? 'bg-[var(--accent-gold)] text-[var(--text-on-accent)] font-medium shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
};
