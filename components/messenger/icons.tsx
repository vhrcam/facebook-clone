import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const solid = (p: P) => ({ viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": true, fill: "currentColor", fillRule: "evenodd" as const, ...p });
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

export const PhoneIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);

export const VideoCallIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h8A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 16.5zM17.5 9.8l2.9-2.1a1 1 0 0 1 1.6.8v7a1 1 0 0 1-1.6.8l-2.9-2.1z" />
  </svg>
);

export const InfoIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM10.7 11h2.6v6.4h-2.6z" />
  </svg>
);

export const MinimizeIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.4, ...p })}>
    <path d="M6 12h12" />
  </svg>
);

export const ExpandIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5" />
  </svg>
);

export const MicIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2.5A3.5 3.5 0 0 0 8.5 6v6a3.5 3.5 0 0 0 7 0V6A3.5 3.5 0 0 0 12 2.5zM6 11a1 1 0 0 0-2 0 8 8 0 0 0 7 7.94V21a1 1 0 1 0 2 0v-2.06A8 8 0 0 0 20 11a1 1 0 1 0-2 0 6 6 0 0 1-12 0z" />
  </svg>
);

export const GalleryIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm3 3.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM5 17.6l4.5-5 3 3 3.5-4.6 3 4V17a1 1 0 0 1-1 1H6a1 1 0 0 1-1-.4z" />
  </svg>
);

export const StickerIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M6 3h12a3 3 0 0 1 3 3v7.5L13.5 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm3 5.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm6 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM8.3 13a.8.8 0 0 0-.2 1.1A4.8 4.8 0 0 0 12 16.2a4.8 4.8 0 0 0 3.9-2.1.8.8 0 1 0-1.3-.9A3.2 3.2 0 0 1 12 14.6a3.2 3.2 0 0 1-2.6-1.4.8.8 0 0 0-1.1-.2z" />
  </svg>
);

export const GifIcon = (p: P) => (
  <svg {...solid(p)}>
    <rect x="2.5" y="5" width="19" height="14" rx="3" />
    <text x="12" y="15" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="var(--card)" fontFamily="system-ui, sans-serif">
      GIF
    </text>
  </svg>
);

export const PlusCircleIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v4h4v2h-4v4h-2v-4H7v-2h4V7z" />
  </svg>
);

export const SmileSolid = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.7 8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zm6.6 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM7.6 13.4a.9.9 0 0 0-.3 1.2A5.5 5.5 0 0 0 12 17.2a5.5 5.5 0 0 0 4.7-2.6.9.9 0 1 0-1.5-.9A3.7 3.7 0 0 1 12 15.4a3.7 3.7 0 0 1-3.2-1.7.9.9 0 0 0-1.2-.3z" />
  </svg>
);

export const RequestsIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 3.5c-5 0-9 3.6-9 8 0 2.4 1.2 4.6 3.1 6.1L5.5 21l4-1.8c.8.2 1.7.3 2.5.3 5 0 9-3.6 9-8s-4-8-9-8z" />
    <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" strokeWidth={2.6} />
  </svg>
);

export const SentIcon = (p: P) => (
  <svg {...line({ strokeWidth: 1.6, ...p })}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.4 2.8 2.8L16.2 9.6" />
  </svg>
);

export const SendingIcon = (p: P) => (
  <svg {...line({ strokeWidth: 1.6, ...p })}>
    <circle cx="12" cy="12" r="9" />
  </svg>
);

export const ProfileIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 14a8 8 0 0 1-5.9-2.6c.9-1.8 3-3 5.9-3s5 1.2 5.9 3A8 8 0 0 1 12 20z" />
  </svg>
);

export const ArchiveIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M3.5 5h17v4h-17zM5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4" />
  </svg>
);

export const MutedIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M9 4.4A5.5 5.5 0 0 1 17.5 9v3.2c0 1.3.4 2.6 1.2 3.6M6.6 6.9A5.5 5.5 0 0 0 6.5 9v3.2c0 1.6-.6 3.2-1.6 4.3h11.6M10 19.5a2.2 2.2 0 0 0 4 0M3.5 3.5l17 17" />
  </svg>
);
