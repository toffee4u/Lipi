import React from 'react';

interface LeafSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  rot: number;
  dur: number;
  delay: number;
  variant: 1 | 2 | 3;
  opacity: number;
  hasBerry?: boolean;
}

/**
 * Deterministic set of lanceolate litchi leaves drifting calmly across the full app viewport.
 * Pure matte SVG shapes tinted strictly via CSS variables so dark & light themes adapt instantaneously.
 */
const DRIFTING_LEAVES: LeafSpec[] = [
  { id: 1, left: '6%', top: '8%', size: 28, rot: -18, dur: 19, delay: -3, variant: 1, opacity: 0.24 },
  { id: 2, left: '22%', top: '18%', size: 20, rot: 34, dur: 23, delay: -11, variant: 2, opacity: 0.18 },
  { id: 3, left: '44%', top: '4%', size: 24, rot: -32, dur: 21, delay: -7, variant: 3, opacity: 0.17 },
  { id: 4, left: '72%', top: '12%', size: 26, rot: 22, dur: 25, delay: -15, variant: 1, opacity: 0.22 },
  { id: 5, left: '90%', top: '22%', size: 22, rot: -45, dur: 20, delay: -5, variant: 2, opacity: 0.20, hasBerry: true },
  { id: 6, left: '12%', top: '44%', size: 22, rot: 48, dur: 24, delay: -18, variant: 3, opacity: 0.19 },
  { id: 7, left: '84%', top: '52%', size: 30, rot: -20, dur: 22, delay: -9, variant: 1, opacity: 0.23 },
  { id: 8, left: '30%', top: '76%', size: 25, rot: 14, dur: 26, delay: -14, variant: 2, opacity: 0.20 },
  { id: 9, left: '58%', top: '68%', size: 21, rot: -38, dur: 19, delay: -4, variant: 3, opacity: 0.17 },
  { id: 10, left: '78%', top: '82%', size: 27, rot: 28, dur: 24, delay: -12, variant: 1, opacity: 0.22, hasBerry: true },
  { id: 11, left: '8%', top: '86%', size: 24, rot: -12, dur: 22, delay: -16, variant: 2, opacity: 0.21 },
  { id: 12, left: '52%', top: '90%', size: 19, rot: 40, dur: 20, delay: -8, variant: 3, opacity: 0.16 },
];

const LitchiLeafMark: React.FC<{ hasBerry?: boolean }> = ({ hasBerry }) => (
  <svg viewBox="0 0 44 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
    <path
      d="M3 13 C11 3, 27 2, 41 11 C28 21, 12 21, 3 13 Z"
      fill="var(--leaf-fill)"
      fillOpacity="0.65"
      stroke="var(--leaf-stroke)"
      strokeOpacity="0.72"
      strokeWidth="0.95"
      strokeLinejoin="round"
    />
    <path
      d="M4 13 C15 11.5, 27 11, 39 11.2"
      stroke="var(--leaf-vein)"
      strokeOpacity="0.62"
      strokeWidth="0.75"
      strokeLinecap="round"
    />
    <path
      d="M14 12.2 C16 9.6, 18.5 8.1, 20.5 7.4 M22 11.6 C24.5 9.1, 27 7.8, 29 7.2 M16 12.5 C18 15, 20.5 16.4, 22.8 17.1 M25 11.8 C27 14.3, 29 15.5, 31 16"
      stroke="var(--leaf-vein)"
      strokeOpacity="0.42"
      strokeWidth="0.6"
      strokeLinecap="round"
    />
    {hasBerry && (
      <g>
        <circle cx="6.5" cy="18.2" r="2.9" fill="var(--leaf-berry)" fillOpacity="0.78" />
        <circle cx="11.2" cy="19.6" r="2.1" fill="var(--leaf-berry)" fillOpacity="0.56" />
      </g>
    )}
  </svg>
);

export const BotanicalBackdrop: React.FC = () => {
  return (
    <div className="lipi-botanical-backdrop" aria-hidden="true">
      {/* Subtle anchored swaying litchi sprig — upper left */}
      <svg
        className="lipi-sprig lipi-sprig-tl"
        viewBox="0 0 180 150"
        fill="none"
      >
        <path
          d="M-8 18 C34 26, 76 54, 128 106"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.52"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M36 30 C28 12, 42 1, 64 7 C58 24, 46 31, 36 30 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.34"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.48"
          strokeWidth="0.9"
        />
        <path
          d="M66 49 C78 28, 102 22, 122 33 C106 50, 84 55, 66 49 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.30"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.46"
          strokeWidth="0.9"
        />
        <path
          d="M68 54 C46 58, 28 74, 24 95 C46 92, 65 77, 68 54 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.28"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.44"
          strokeWidth="0.9"
        />
        <path
          d="M104 82 C122 72, 148 76, 162 94 C140 104, 118 99, 104 82 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.26"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.44"
          strokeWidth="0.9"
        />
        <path d="M98 76 C94 90, 92 100, 90 106" stroke="var(--leaf-stroke)" strokeOpacity="0.42" strokeWidth="0.9" />
        <circle cx="88" cy="112" r="5.5" fill="var(--leaf-berry)" fillOpacity="0.44" />
        <circle cx="98" cy="108" r="4.2" fill="var(--leaf-berry)" fillOpacity="0.34" />
      </svg>

      {/* Subtle anchored swaying litchi sprig — lower right */}
      <svg
        className="lipi-sprig lipi-sprig-br"
        viewBox="0 0 180 150"
        fill="none"
      >
        <path
          d="M188 134 C146 122, 102 92, 54 42"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.50"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M144 118 C150 96, 136 80, 116 84 C120 104, 130 116, 144 118 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.30"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.46"
          strokeWidth="0.9"
        />
        <path
          d="M114 96 C94 106, 70 104, 54 88 C74 74, 98 78, 114 96 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.28"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.44"
          strokeWidth="0.9"
        />
        <path
          d="M96 78 C108 56, 102 32, 82 22 C74 44, 80 66, 96 78 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.25"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />
        <circle cx="52" cy="40" r="5" fill="var(--leaf-berry)" fillOpacity="0.40" />
        <circle cx="62" cy="34" r="3.6" fill="var(--leaf-berry)" fillOpacity="0.30" />
      </svg>

      {/* Subtle top-right hanging twig */}
      <svg
        className="lipi-sprig lipi-sprig-tr"
        viewBox="0 0 140 110"
        fill="none"
      >
        <path
          d="M146 8 C114 18, 86 40, 56 76"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.42"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M108 22 C96 8, 76 6, 62 18 C78 30, 94 31, 108 22 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.26"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.40"
          strokeWidth="0.85"
        />
        <path
          d="M84 44 C102 48, 116 62, 116 80 C96 74, 84 62, 84 44 Z"
          fill="var(--leaf-fill)"
          fillOpacity="0.22"
          stroke="var(--leaf-stroke)"
          strokeOpacity="0.38"
          strokeWidth="0.85"
        />
        <circle cx="54" cy="79" r="3.8" fill="var(--leaf-berry)" fillOpacity="0.36" />
      </svg>

      {/* Gentle drifting individual litchi leaves across the entire viewport */}
      {DRIFTING_LEAVES.map((leaf) => (
        <span
          key={leaf.id}
          className={`lipi-drift-leaf lipi-drift-v${leaf.variant}`}
          style={{
            left: leaf.left,
            top: leaf.top,
            width: `${leaf.size}px`,
            height: `${Math.round(leaf.size * 0.56)}px`,
            ['--leaf-base-rot' as string]: `${leaf.rot}deg`,
            ['--leaf-op' as string]: String(leaf.opacity),
            animationDuration: `${leaf.dur}s`,
            animationDelay: `${leaf.delay}s`,
          }}
        >
          <LitchiLeafMark hasBerry={leaf.hasBerry} />
        </span>
      ))}
    </div>
  );
};
