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
        {/* Background layer with mask */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-black/70 to-transparent pb-16 backdrop-blur-2xl [mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] -z-10" />
        
        {/* Content layer */}
        <div className="flex justify-between items-center px-6 py-4">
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
