import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const solid = (p: P) => ({ viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": true, fill: "currentColor", ...p });
const line = (p: P) => ({
  viewBox: "0 0 24 24",
  width: 20,
  height: 20,
  "aria-hidden": true,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...p,
});

export const PauseIcon = (p: P) => (
  <svg {...solid(p)}>
    <rect x="6" y="4.5" width="4" height="15" rx="1.2" />
    <rect x="14" y="4.5" width="4" height="15" rx="1.2" />
  </svg>
);

export const PlayIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M7 4.9v14.2a1 1 0 0 0 1.5.86l11.6-7.1a1 1 0 0 0 0-1.72L8.5 4.04A1 1 0 0 0 7 4.9z" />
  </svg>
);

export const SoundOffIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </svg>
);

export const SoundOnIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
);

export const EyeIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
