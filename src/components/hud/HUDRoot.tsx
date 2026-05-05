import { useLocation } from 'react-router-dom';
import { AppLogo } from './AppLogo';
import { NavPills } from './NavPills';
import { TodayEvents } from './TodayEvents';
import { PlanetCard } from './PlanetCard';
import { CameraControlsHUD } from './CameraControlsHUD';

export const HUDRoot = () => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <>
      {/* ── Fixed Header Bar ── */}
      <div className="fixed top-0 left-0 right-0 z-[65] pointer-events-none">
        {/* Background — soft fade on paper, dark on cosmos */}
        <div
          className="absolute inset-0 pb-12 -z-10"
          style={{
            background: isLandingPage
              ? 'linear-gradient(to bottom, rgba(2,5,10,0.95), rgba(2,5,10,0.4) 60%, transparent)'
              : 'linear-gradient(to bottom, var(--bg-body) 30%, color-mix(in srgb, var(--bg-body) 70%, transparent) 80%, transparent)',
            maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
          }}
        />

        {/* Content */}
        <div className="flex justify-between items-center px-6 py-4 gap-4">
          <div className="flex flex-col gap-4 pointer-events-auto">
            <AppLogo />
          </div>

          <div className="flex justify-center pointer-events-auto">
            <NavPills />
          </div>

          <div className="flex justify-end pointer-events-auto">
            {isLandingPage && <CameraControlsHUD />}
          </div>
        </div>
      </div>

      {/* ── Bottom Row (landing page only) ── */}
      {isLandingPage && (
        <div className="fixed bottom-6 left-6 z-10 pointer-events-auto">
          <div className="w-[220px]">
            <TodayEvents />
          </div>
        </div>
      )}

      {/* ── Floating Planet Card (landing page only) ── */}
      {isLandingPage && <PlanetCard />}
    </>
  );
};
