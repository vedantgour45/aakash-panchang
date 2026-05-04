interface MoonPhaseIconProps {
  phase: number;
  size?: number;
  className?: string;
}

export const MoonPhaseIcon = ({ phase, size = 24, className }: MoonPhaseIconProps) => {
  const illumination = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  
  let emoji: string;
  if (phase < 0.03 || phase > 0.97) emoji = '🌑';
  else if (phase < 0.22) emoji = '🌒';
  else if (phase < 0.28) emoji = '🌓';
  else if (phase < 0.47) emoji = '🌔';
  else if (phase < 0.53) emoji = '🌕';
  else if (phase < 0.72) emoji = '🌖';
  else if (phase < 0.78) emoji = '🌗';
  else emoji = '🌘';
  
  return (
    <span className={className} style={{ fontSize: size, lineHeight: 1 }} role="img" aria-label={`Moon phase: ${illumination.toFixed(0)}% illuminated`}>
      {emoji}
    </span>
  );
};
