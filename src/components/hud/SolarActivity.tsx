import { GlassPanel } from '../ui/GlassPanel';
import { Skeleton } from '../ui/Skeleton';
import { useSolarWind, useKpIndex } from '../../hooks/useSpaceWeather';

const KP_LABEL: Record<string, { label: string; color: string }> = {
  quiet:     { label: 'Quiet',     color: 'text-good' },
  unsettled: { label: 'Unsettled', color: 'text-warning' },
  active:    { label: 'Active',    color: 'text-warning' },
  storm:     { label: 'Storm',     color: 'text-bad' },
};

export const SolarActivity = () => {
  const { data: wind, isLoading: windLoading, isError: windError } = useSolarWind();
  const { data: kpList, isLoading: kpLoading, isError: kpError } = useKpIndex();
  const latestKp = kpList?.[kpList.length - 1];
  const status = latestKp ? KP_LABEL[latestKp.status] : null;

  return (
    <GlassPanel className="p-3 w-56">
      <h3 className="font-display text-base tracking-widest text-solar mb-2">Solar Weather</h3>
      <div className="flex flex-col gap-1.5 text-sm font-data">
        <div className="flex justify-between items-center">
          <span className="text-secondary">Solar Wind</span>
          {windLoading ? (
            <Skeleton variant="line" className="w-16 h-4" />
          ) : windError || !wind || wind.speed === 0 ? (
            <span className="text-tertiary">--</span>
          ) : (
            <span className="text-primary tracking-wider">{Math.round(wind.speed)} km/s</span>
          )}
        </div>
        <div className="flex justify-between items-center">
          <span className="text-secondary">Kp Index</span>
          {kpLoading ? (
            <Skeleton variant="line" className="w-20 h-4" />
          ) : kpError || !latestKp ? (
            <span className="text-tertiary">--</span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className={status?.color ?? 'text-primary'}>{latestKp.kp.toFixed(1)}</span>
              <span className="text-xs text-secondary">{status?.label}</span>
            </div>
          )}
        </div>
      </div>
    </GlassPanel>
  );
};
