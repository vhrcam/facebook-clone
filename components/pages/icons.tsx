import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

export const FlagIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden {...p}>
    <path d="M4 2.5a1 1 0 0 1 1 1v.3c3.7-1.6 6.6 1.6 11.5-.2a.8.8 0 0 1 1.1.8v8.4a1 1 0 0 1-.6.9c-5.1 2-8.2-1.2-12 .4v7.4a1 1 0 0 1-2 0V3.5a1 1 0 0 1 1-1z" />
  </svg>
);

const line = (p: P) => ({ viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p });

export const PhoneIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M6.6 3.5h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.5 6.5l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
  </svg>
);

export const MailIcon = (p: P) => (
  <svg {...line(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

export const LinkIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

export const PriceIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0z" />
    <circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

export const InfoIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <circle cx="12" cy="7.8" r=".6" fill="currentColor" />
  </svg>
);
