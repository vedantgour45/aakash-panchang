import { useLocation } from 'react-router-dom';
import { AppLogo } from './AppLogo';
import { NavPills } from './NavPills';
import { PlanetCard } from './PlanetCard';
import { CameraControlsHUD } from './CameraControlsHUD';
import { LocationPicker } from './LocationPicker';
import { SoundToggle } from './SoundToggle';

export const HUDRoot = () => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 pointer-events-none"
        style={{ zIndex: 'var(--z-hud-top)' }}
      >
        <div
          className="absolute inset-0 pb-12 -z-10"
          style={{
            background: isLandingPage
              ? 'linear-gradient(to bottom, rgba(0,0,0,0.95), rgba(0,0,0,0.4) 60%, transparent)'
              : 'linear-gradient(to bottom, var(--bg-body) 30%, color-mix(in srgb, var(--bg-body) 70%, transparent) 80%, transparent)',
            maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
          }}
        />

        <div className="flex justify-between items-center px-6 py-4 gap-4">
          <div className="flex flex-col gap-4 pointer-events-auto">
            <AppLogo />
          </div>

          <div className="flex justify-center pointer-events-auto">
            <NavPills />
          </div>

          <div className="flex justify-end items-center gap-3 pointer-events-auto">
            <SoundToggle />
            <LocationPicker />
            {isLandingPage && <CameraControlsHUD />}
          </div>
        </div>
      </div>

      {isLandingPage && <PlanetCard />}
    </>
  );
};
