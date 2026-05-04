/**
 * PlanetaryRings — lightweight procedural ring systems.
 *
 * Each planet gets its own config: number of bands, inner/outer radii,
 * tilt, colour, and opacity — all kept subtle so the planet texture
 * remains clearly visible underneath.
 */
import * as THREE from 'three';

interface RingBand {
  inner: number;
  outer: number;
  opacity: number;
}

interface RingConfig {
  bands:     RingBand[];
  color:     string;
  /** Euler rotation applied to every band mesh */
  rotation:  [number, number, number];
  segments:  number;
}

const CONFIGS: Record<string, RingConfig> = {
  // ── Jupiter ─────────────────────────────────────────────────────────────────
  // Jupiter size = 3.5. Saturn inner=3.8, outer=6.5 for size=3.0
  // Scale: inner ≈ 1.4× planet, outer ≈ 2.5× planet → 4.9 – 8.8
  jupiter: {
    color:    '#d4b896',
    rotation: [Math.PI / 2, 0, 0.08],
    segments: 128,
    bands: [
      { inner: 4.8, outer: 6.5, opacity: 0.08 },   // halo — wide but nearly invisible
      { inner: 6.5, outer: 8.2, opacity: 0.05 },   // gossamer ring — very faint
    ],
  },

  // ── Uranus ──────────────────────────────────────────────────────────────────
  // Uranus size = 2.0. Target: inner ≈ 1.5× planet, outer ≈ 3.0× planet → 3.0 – 6.0
  // Nearly edge-on due to 98° axial tilt
  uranus: {
    color:    '#556677',
    rotation: [Math.PI * 0.05, 0, Math.PI * 0.55],
    segments: 128,
    bands: [
      { inner: 3.00, outer: 3.10, opacity: 0.55 },
      { inner: 3.20, outer: 3.30, opacity: 0.50 },
      { inner: 3.42, outer: 3.52, opacity: 0.48 },
      { inner: 3.65, outer: 3.74, opacity: 0.52 },
      { inner: 3.88, outer: 3.97, opacity: 0.50 },
      { inner: 4.12, outer: 4.21, opacity: 0.47 },
      { inner: 4.36, outer: 4.45, opacity: 0.49 },
      { inner: 4.60, outer: 4.69, opacity: 0.46 },
      { inner: 4.86, outer: 4.94, opacity: 0.48 },
      { inner: 5.10, outer: 5.18, opacity: 0.45 },
      { inner: 5.32, outer: 5.41, opacity: 0.50 },
      { inner: 5.56, outer: 5.68, opacity: 0.55 },  // epsilon — widest/brightest
      { inner: 5.82, outer: 5.90, opacity: 0.44 },
    ],
  },

  // ── Neptune ─────────────────────────────────────────────────────────────────
  // Neptune size = 1.9. Target: inner ≈ 1.6× planet, outer ≈ 2.8× planet → 3.0 – 5.3
  neptune: {
    color:    '#3355aa',
    rotation: [Math.PI / 2, 0, 0.15],
    segments: 128,
    bands: [
      { inner: 3.00, outer: 3.10, opacity: 0.40 },  // Galle
      { inner: 3.60, outer: 3.70, opacity: 0.38 },  // Le Verrier
      { inner: 3.95, outer: 4.05, opacity: 0.36 },  // Lassell
      { inner: 4.30, outer: 4.38, opacity: 0.35 },  // Arago
      { inner: 4.70, outer: 4.82, opacity: 0.50 },  // Adams — densest arcs
    ],
  },
};

// ─── Component ───────────────────────────────────────────────────────────────

interface PlanetaryRingsProps {
  planetName: string;
  position:   [number, number, number];
}

export const PlanetaryRings = ({ planetName, position }: PlanetaryRingsProps) => {
  const cfg = CONFIGS[planetName];
  if (!cfg) return null;

  return (
    <group position={position}>
      {cfg.bands.map((band, i) => (
        <mesh key={i} rotation={new THREE.Euler(...cfg.rotation)} renderOrder={1}>
          <ringGeometry args={[band.inner, band.outer, cfg.segments]} />
          <meshBasicMaterial
            color={cfg.color}
            transparent
            opacity={band.opacity}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
};
