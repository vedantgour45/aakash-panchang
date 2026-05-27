import { SolarSystemScene } from '../components/canvas/SolarSystemScene';
import { SoundEffects } from '../components/SoundEffects';

export const LandingPage = () => {
  return (
    // `isolation: isolate` confines the 3D scene's drei <Html> planet labels
    // (which render with a very high internal z-index) to their own stacking
    // context, so they can never paint over the HUD or modals above them.
    <div className="relative w-full h-full" style={{ isolation: 'isolate' }}>
      <SolarSystemScene />
      <SoundEffects />
    </div>
  );
};

export default LandingPage;
