import { GlassPanel } from '../ui/GlassPanel';

export const SolarActivity = () => {
  return (
    <GlassPanel className="p-3 w-56">
      <h3 className="font-display text-base tracking-widest text-solar mb-2">SOLAR WEATHER</h3>
      <div className="flex flex-col gap-1 text-base font-data">
        <div className="flex justify-between items-center">
          <span className="text-secondary">Solar Wind:</span>
          <span className="text-primary tracking-wider">340 km/s</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-secondary">Kp Index:</span>
          <div className="flex items-center gap-1">
            <span className="text-green-400">2.0</span>
            <span className="text-sm text-secondary">Quiet</span>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
};
