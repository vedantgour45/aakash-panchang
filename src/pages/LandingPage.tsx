import { SolarSystemScene } from '../components/canvas/SolarSystemScene';

export const LandingPage = () => {
  return (
    <div className="relative w-full h-full">
      {/* 3D Scene */}
      <SolarSystemScene />
    </div>
  );
};

export default LandingPage;
