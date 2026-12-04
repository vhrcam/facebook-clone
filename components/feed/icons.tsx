import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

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

const solid = (p: P) => ({ viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": true, fill: "currentColor", ...p });

export const LikeIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M7 10.5v9.5H4.5a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5z" />
    <path d="m7 10.5 3.6-6.6a2 2 0 0 1 3.7 1.4l-.9 4.2h5.2a2.3 2.3 0 0 1 2.2 2.8l-1.4 6.2a2.3 2.3 0 0 1-2.2 1.8H7" />
  </svg>
);

export const LikeSolid = (p: P) => (
  <svg {...solid(p)}>
    <path d="M3 12a1.5 1.5 0 0 1 1.5-1.5H7V21H4.5A1.5 1.5 0 0 1 3 19.5zM8.5 10.2l3.4-6.4a2.4 2.4 0 0 1 4.4 1.7l-.7 3.4h4.2a2.8 2.8 0 0 1 2.7 3.4l-1.4 6.3A3 3 0 0 1 18.2 21H8.5z" />
  </svg>
);

export const DislikeIcon = (p: P) => (
  <svg {...line(p)} transform="rotate(180)">
    <path d="M7 10.5v9.5H4.5a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5z" />
    <path d="m7 10.5 3.6-6.6a2 2 0 0 1 3.7 1.4l-.9 4.2h5.2a2.3 2.3 0 0 1 2.2 2.8l-1.4 6.2a2.3 2.3 0 0 1-2.2 1.8H7" />
  </svg>
);

export const DislikeSolid = (p: P) => (
  <svg {...solid(p)} transform="rotate(180)">
    <path d="M3 12a1.5 1.5 0 0 1 1.5-1.5H7V21H4.5A1.5 1.5 0 0 1 3 19.5zM8.5 10.2l3.4-6.4a2.4 2.4 0 0 1 4.4 1.7l-.7 3.4h4.2a2.8 2.8 0 0 1 2.7 3.4l-1.4 6.3A3 3 0 0 1 18.2 21H8.5z" />
  </svg>
);

export const CommentIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 3.5c-5 0-9 3.6-9 8 0 2.4 1.2 4.6 3.1 6.1L5.5 21l4-1.8c.8.2 1.7.3 2.5.3 5 0 9-3.6 9-8s-4-8-9-8z" />
  </svg>
);

export const ShareIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M13.5 5v4C7.7 9.6 4.4 13.3 3.5 19c2.4-3.2 5.6-4.7 10-4.7V19L21 12z" />
  </svg>
);

export const SmileIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
    <path d="M9 9.5h.01M15 9.5h.01" strokeWidth={2.8} />
  </svg>
);

export const CameraOutline = (p: P) => (
  <svg {...line(p)}>
    <path d="M4.5 7.5h2.8l1.5-2.5h6.4l1.5 2.5h2.8A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5V9a1.5 1.5 0 0 1 1.5-1.5z" />
    <circle cx="12" cy="13.5" r="3.5" />
  </svg>
);

export const GifIcon = (p: P) => (
  <svg {...line({ strokeWidth: 1.8, ...p })}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M10 10H8.5A1.5 1.5 0 0 0 7 11.5v1A1.5 1.5 0 0 0 8.5 14H10v-2H9M12.5 10v4M15.5 14v-4H18M15.5 12h2" strokeWidth={1.6} />
  </svg>
);

export const StickerIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M20.5 13.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v12A2.5 2.5 0 0 0 6 20.5h7.5z" />
    <path d="M20.5 13.5h-4.5a2.5 2.5 0 0 0-2.5 2.5v4.5" />
    <path d="M8.5 13a4.5 4.5 0 0 0 4.5 1.8" />
  </svg>
);

export const AvatarStickerIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="10" r="3" />
    <path d="M6.5 18.5c1.2-2.2 3.2-3.5 5.5-3.5s4.3 1.3 5.5 3.5" />
  </svg>
);

export const SendIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M3.4 20.4 21 12.9a1 1 0 0 0 0-1.8L3.4 3.6a.7.7 0 0 0-1 .8L4.6 11l8.4 1-8.4 1-2.2 6.6a.7.7 0 0 0 1 .8z" />
  </svg>
);

export const HideIcon = (p: P) => (
  <svg {...line(p)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </svg>
);

export const TrashIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 6.5h16M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7M6 6.5l.9 12.3A1.8 1.8 0 0 0 8.7 20.5h6.6a1.8 1.8 0 0 0 1.8-1.7L18 6.5" />
  </svg>
);

export const BookmarkOutline = (p: P) => (
  <svg {...line(p)}>
    <path d="M6.5 3.5h11a1 1 0 0 1 1 1v15.6a.5.5 0 0 1-.8.4L12 16.5l-5.7 4a.5.5 0 0 1-.8-.4V4.5a1 1 0 0 1 1-1z" />
  </svg>
);

export const LinkIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />
  </svg>
);

export const BackIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.4, ...p })}>
    <path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5" />
  </svg>
);

export const SearchSmall = (p: P) => (
  <svg {...line(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.6-4.6" />
  </svg>
);

export const PhotoAddIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M18 2.5a1 1 0 0 1 1 1V5h1.5a1 1 0 0 1 0 2H19v1.5a1 1 0 0 1-2 0V7h-1.5a1 1 0 0 1 0-2H17V3.5a1 1 0 0 1 1-1zM5.5 5H13v2H5.5a.5.5 0 0 0-.5.5v8.8l3.3-3.6a1.5 1.5 0 0 1 2.2 0l1.8 2 3.3-3.6a1.5 1.5 0 0 1 2.2 0l1.2 1.3V11h2v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5z" />
  </svg>
);

export const ZoomInIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.6-4.6M10.5 7.8v5.4M7.8 10.5h5.4" />
  </svg>
);

export const ZoomOutIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.6-4.6M7.8 10.5h5.4" />
  </svg>
);

export const SlidersIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
);
