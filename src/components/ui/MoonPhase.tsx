interface MoonPhaseProps {
  /** Illuminated fraction, 0 (new) → 1 (full). */
  illumination: number;
  /** Waxing = lit limb on the right; waning = lit limb on the left. */
  waxing: boolean;
  size?: number;
  className?: string;
  glow?: boolean;
}

/**
 * Accurate moon-phase renderer. Builds the lit region as a polygon from the
 * sunlit limb (a semicircle) and the terminator (a half-ellipse whose width
 * tracks illumination). New moon → dark disc; full moon → bright disc.
 */
export const MoonPhase = ({ illumination, waxing, size = 80, className, glow = true }: MoonPhaseProps) => {
  const r = 47;
  const cx = 50, cy = 50;
  const f = Math.min(1, Math.max(0, illumination));
  const rx = r * (1 - 2 * f); // signed terminator half-width
  const N = 48;

  const pts: string[] = [];
  // Sunlit limb — top → bottom, through the lit side.
  for (let i = 0; i <= N; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / N;
    const x = r * Math.cos(t);
    const y = r * Math.sin(t);
    pts.push(`${(cx + (waxing ? x : -x)).toFixed(2)},${(cy + y).toFixed(2)}`);
  }
  // Terminator — bottom → top.
  for (let i = N; i >= 0; i--) {
    const t = -Math.PI / 2 + (Math.PI * i) / N;
    const x = rx * Math.cos(t);
    const y = r * Math.sin(t);
    pts.push(`${(cx + (waxing ? x : -x)).toFixed(2)},${(cy + y).toFixed(2)}`);
  }

  const litVisible = f > 0.01;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`Moon ${Math.round(f * 100)}% illuminated`}
      style={glow && litVisible ? { filter: `drop-shadow(0 0 ${Math.round(size * 0.12)}px color-mix(in srgb, var(--accent-warm-soft) ${Math.round(f * 50)}%, transparent))` } : undefined}
    >
      <defs>
        <radialGradient id="moonLit" cx="38%" cy="34%" r="68%">
          <stop offset="0%"   stopColor="#ffffff" />
          <stop offset="55%"  stopColor="color-mix(in srgb, #ffffff 80%, var(--accent-warm-soft))" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--accent-warm-soft) 70%, var(--ink-subtle))" />
        </radialGradient>
      </defs>

      {/* Dark base disc */}
      <circle cx={cx} cy={cy} r={r} fill="color-mix(in srgb, var(--surface-2) 80%, #000)" />

      {/* Lit region */}
      {litVisible && <polygon points={pts.join(' ')} fill="url(#moonLit)" />}

      {/* Rim */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="color-mix(in srgb, var(--accent-warm-soft) 30%, transparent)"
        strokeWidth={0.8}
      />
    </svg>
  );
};
