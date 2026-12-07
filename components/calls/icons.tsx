import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const solid = (p: P) => ({ viewBox: "0 0 24 24", width: 24, height: 24, fill: "currentColor", "aria-hidden": true, ...p });

export const PhoneIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M7.2 3.5 9.4 8a1.2 1.2 0 0 1-.3 1.4l-1.3 1.1a12 12 0 0 0 5.7 5.7l1.1-1.3a1.2 1.2 0 0 1 1.4-.3l4.5 2.2a1.2 1.2 0 0 1 .6 1.4l-.6 2.2a2.2 2.2 0 0 1-2.1 1.6A16.5 16.5 0 0 1 2 5.6a2.2 2.2 0 0 1 1.6-2.1l2.2-.6a1.2 1.2 0 0 1 1.4.6z" />
  </svg>
);

export const HangUpIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 8.5c3.8 0 7.2 1.2 9.4 3.3a1.6 1.6 0 0 1 0 2.3l-1.7 1.6a1.3 1.3 0 0 1-1.6.1l-2.3-1.5a1.3 1.3 0 0 1-.6-1.1v-1.6a12.6 12.6 0 0 0-6.4 0v1.6a1.3 1.3 0 0 1-.6 1.1l-2.3 1.5a1.3 1.3 0 0 1-1.6-.1l-1.7-1.6a1.6 1.6 0 0 1 0-2.3C4.8 9.7 8.2 8.5 12 8.5z" />
  </svg>
);

export const CamIcon = ({ off, ...p }: P & { off?: boolean }) => (
  <svg {...solid(p)}>
    <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h8A2.5 2.5 0 0 1 16 6.5v1.6l3.7-2.4A.9.9 0 0 1 21 6.5v11a.9.9 0 0 1-1.3.8L16 15.9v1.6a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 17.5z" />
    {off && <path d="M3.5 3.5 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
  </svg>
);

export const MicIcon = ({ off, ...p }: P & { off?: boolean }) => (
  <svg {...solid(p)}>
    <path d="M12 2.5a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 0 1-7 0V6A3.5 3.5 0 0 1 12 2.5zM5.5 11a1 1 0 0 1 1 1 5.5 5.5 0 0 0 11 0 1 1 0 1 1 2 0 7.5 7.5 0 0 1-6.5 7.4V21h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-1.6A7.5 7.5 0 0 1 4.5 12a1 1 0 0 1 1-1z" />
    {off && <path d="M3.5 3.5 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
  </svg>
);
