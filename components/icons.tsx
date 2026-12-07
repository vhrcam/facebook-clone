import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (p: P) => ({ viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": true, ...p });
const line = (p: P) => ({ ...base(p), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
const solid = (p: P) => ({ ...base(p), fill: "currentColor" });

export const SearchIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.6-4.6" />
  </svg>
);

export const HomeIcon = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled ? (
    <svg {...solid(p)}>
      <path d="M3 10.6 12 3l9 7.6V21a1 1 0 0 1-1 1h-5v-6.5H9V22H4a1 1 0 0 1-1-1z" />
    </svg>
  ) : (
    <svg {...line(p)}>
      <path d="M3.5 10.8 12 3.6l8.5 7.2V20.5a.5.5 0 0 1-.5.5h-4.5v-6h-7v6H4a.5.5 0 0 1-.5-.5z" />
    </svg>
  );

export const FriendsIcon = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled ? (
    <svg {...solid(p)}>
      <circle cx="9" cy="8" r="4" />
      <path d="M1.5 20.2C1.5 16.8 4.3 14 7.7 14h2.6c3.4 0 6.2 2.8 6.2 6.2v.3a1 1 0 0 1-1 1H2.5a1 1 0 0 1-1-1z" />
      <circle cx="17" cy="8.5" r="3.2" />
      <path d="M17.9 21.5a2.4 2.4 0 0 0 .1-.7v-.6c0-2.2-.9-4.3-2.4-5.8l1.2-.1c3.1 0 5.7 2.5 5.7 5.7v.5a1 1 0 0 1-1 1z" />
    </svg>
  ) : (
    <svg {...line(p)}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20.5v-.3A5.7 5.7 0 0 1 8.2 14.5h1.6a5.7 5.7 0 0 1 5.7 5.7v.3" />
      <path d="M15.3 5.2a3 3 0 1 1 1.7 5.6" />
      <path d="M18.3 14.6a5 5 0 0 1 3.7 4.8v.6" />
    </svg>
  );

export const VideoIcon = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled ? (
    <svg {...solid(p)}>
      <path d="M6 3h12a3 3 0 0 1 3 3v1.5H3V6a3 3 0 0 1 3-3zM3 9h18v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zm7 2.6v5.8l5-2.9z" fillRule="evenodd" />
    </svg>
  ) : (
    <svg {...line(p)}>
      <rect x="3" y="3.5" width="18" height="17" rx="3.5" />
      <path d="M3 8.5h18M8.5 3.5l2.5 5M14 3.5l2.5 5" />
      <path d="M10 12v5l4.3-2.5z" fill="currentColor" stroke="none" />
    </svg>
  );

export const MarketplaceIcon = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled ? (
    <svg {...solid(p)}>
      <path d="M4.3 3h15.4L22 8.6c0 1.9-1.5 3.4-3.4 3.4-1.1 0-2-.5-2.6-1.3-.6.8-1.6 1.3-2.7 1.3h-.6c-1.1 0-2-.5-2.7-1.3-.6.8-1.5 1.3-2.6 1.3C5.5 12 4 10.5 4 8.6zM5 13.4c1.2.4 2.5.3 3.7-.4 1 .6 2.1.9 3.3.9s2.3-.3 3.3-.9c1.1.7 2.5.8 3.7.4V20a1 1 0 0 1-1 1h-4v-5.5h-4V21H6a1 1 0 0 1-1-1z" />
    </svg>
  ) : (
    <svg {...line(p)}>
      <path d="M4.5 3.5h15l1.9 5a2.9 2.9 0 0 1-5.3 1.6 3.2 3.2 0 0 1-2.8 1.6h-.6a3.2 3.2 0 0 1-2.8-1.6 2.9 2.9 0 0 1-5.3-1.6z" />
      <path d="M5 12.5v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.5M10 21v-5h4v5" />
    </svg>
  );

export const GamingIcon = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled ? (
    <svg {...solid(p)}>
      <path
        fillRule="evenodd"
        d="M7.5 5.5h9a6.5 6.5 0 0 1 0 13h-.6l-2-1.7h-3.8l-2 1.7h-.6a6.5 6.5 0 0 1 0-13zM7 9a.9.9 0 0 0-.9.9v1.2H4.9a.9.9 0 0 0 0 1.8h1.2v1.2a.9.9 0 0 0 1.8 0v-1.2h1.2a.9.9 0 0 0 0-1.8H7.9V9.9A.9.9 0 0 0 7 9zm9.3.7a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2 2.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"
      />
    </svg>
  ) : (
    <svg {...line(p)}>
      <path d="M7.5 6h9a6 6 0 0 1 0 12h-.4l-2-1.7h-4.2l-2 1.7h-.4a6 6 0 0 1 0-12z" />
      <path d="M7 10v4M5 12h4" />
      <circle cx="16.3" cy="11" r=".6" fill="currentColor" />
      <circle cx="18.2" cy="13.2" r=".6" fill="currentColor" />
    </svg>
  );

export const MenuIcon = (p: P) => (
  <svg {...solid(p)}>
    {[4, 10, 16].flatMap((y) => [4, 10, 16].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4.4" height="4.4" rx="1.3" />))}
  </svg>
);

export const HamburgerIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.2, ...p })}>
    <path d="M4 6.5h16M4 12h16M4 17.5h16" />
  </svg>
);

export const MessengerIcon = (p: P) => (
  <svg {...solid(p)}>
    <path
      fillRule="evenodd"
      d="M12 2C6.4 2 2 6.1 2 11.7c0 2.9 1.2 5.5 3.2 7.3.2.2.3.4.3.6l.1 1.8c0 .6.6 1 1.2.7l2-.9c.2-.1.4-.1.6 0 .9.2 1.8.4 2.6.4 5.6 0 10-4.1 10-9.6S17.6 2 12 2zm6 7.5-2.9 4.6c-.5.7-1.5.9-2.2.4l-2.3-1.7a.6.6 0 0 0-.7 0l-3.1 2.3c-.4.3-1-.2-.7-.6l2.9-4.6c.5-.7 1.5-.9 2.2-.4l2.3 1.7c.2.2.5.2.7 0l3.1-2.3c.4-.3 1 .2.7.6z"
    />
  </svg>
);

export const BellIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a6.2 6.2 0 0 0-6.2 6.2v3.4l-1.6 3.1A1.2 1.2 0 0 0 5.3 16.5h13.4a1.2 1.2 0 0 0 1.1-1.8l-1.6-3.1V8.2A6.2 6.2 0 0 0 12 2zm-2.8 16.2a2.8 2.8 0 0 0 5.6 0z" />
  </svg>
);

export const ChevronDown = (p: P) => (
  <svg {...line({ strokeWidth: 2.5, ...p })}>
    <path d="m6 9.5 6 6 6-6" />
  </svg>
);

export const ChevronRight = (p: P) => (
  <svg {...line({ strokeWidth: 2.5, ...p })}>
    <path d="m9.5 6 6 6-6 6" />
  </svg>
);

export const ChevronLeft = (p: P) => (
  <svg {...line({ strokeWidth: 2.5, ...p })}>
    <path d="m14.5 6-6 6 6 6" />
  </svg>
);

export const CaretDown = (p: P) => (
  <svg {...solid(p)}>
    <path d="M6.5 9.5h11l-5.5 6z" />
  </svg>
);

export const CloseIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.4, ...p })}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const DotsIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="5" cy="12" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="19" cy="12" r="2" />
  </svg>
);

export const PlusIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.4, ...p })}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CheckIcon = (p: P) => (
  <svg {...line({ strokeWidth: 2.4, ...p })}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const GlobeIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.3 6.7 8 8zm4 12c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z" />
  </svg>
);

export const AudienceFriendsIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="8.5" cy="7.5" r="3.5" />
    <path d="M2 18.5c0-3 2.4-5.5 5.4-5.5h2.2c3 0 5.4 2.5 5.4 5.5v.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />
    <circle cx="16.5" cy="8" r="2.8" />
    <path d="M17 20a2 2 0 0 0 .1-.6v-.9c0-1.9-.7-3.6-1.9-4.9l.7-.1c2.6 0 4.6 2.1 4.6 4.6v.9a1 1 0 0 1-1 1z" />
  </svg>
);

export const LockIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z" />
  </svg>
);

export const CameraIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M9.2 3.5a2 2 0 0 0-1.7 1L6.6 6H5a3 3 0 0 0-3 3v8.5a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-1.6l-.9-1.5a2 2 0 0 0-1.7-1zM12 9a4.2 4.2 0 1 1 0 8.4A4.2 4.2 0 0 1 12 9z" />
  </svg>
);

export const PencilIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M16.6 2.9a2.4 2.4 0 0 1 3.4 0l1.1 1.1a2.4 2.4 0 0 1 0 3.4L9.4 19.1a3 3 0 0 1-1.3.8l-4.4 1.3a.8.8 0 0 1-1-1l1.3-4.4c.1-.5.4-.9.8-1.3z" />
  </svg>
);

export const ComposeIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
    <path d="M17.6 3.4a2 2 0 0 1 2.9 2.9L12.3 14.5l-3.8.9.9-3.8z" />
  </svg>
);

export const GearIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.47.47 0 0 0-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.48.48 0 0 0-.12-.61zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z" />
  </svg>
);

export const HelpIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 15.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm1.4-5.4c-.6.4-.7.6-.7 1.1v.3h-2.2v-.5c0-1.2.4-1.8 1.4-2.5.7-.5 1-.8 1-1.4 0-.7-.5-1.1-1.3-1.1-.8 0-1.4.5-1.5 1.3H7.9C8 7.6 9.6 6.2 12 6.2c2.3 0 3.8 1.3 3.8 3.1 0 1.3-.7 2.1-2.4 2.9z" />
  </svg>
);

export const ReportIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2C6.5 2 2 6 2 11c0 2.6 1.2 4.9 3.2 6.6V21a.8.8 0 0 0 1.2.7l3-1.8c.8.2 1.7.3 2.6.3 5.5 0 10-4 10-9.2S17.5 2 12 2zm-1.1 4.5h2.2l-.3 6.2h-1.6zM12 16.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z" />
  </svg>
);

export const MoonIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M10.3 2.2a1 1 0 0 1 .8 1.4 7.5 7.5 0 0 0 9.3 9.3 1 1 0 0 1 1.4.8A10 10 0 1 1 10.3 2.2z" />
  </svg>
);

export const LogoutIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M4 3h9a2 2 0 0 1 2 2v3h-2V5H4v14h9v-3h2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm13.3 4.3L22 12l-4.7 4.7-1.4-1.4 2.3-2.3H9v-2h9.2l-2.3-2.3z" />
  </svg>
);

export const PersonAddIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="9.5" cy="7.5" r="4" />
    <path d="M2 19.5c0-3.3 2.7-6 6-6h3c1 0 1.9.2 2.7.6a6.5 6.5 0 0 0-.5 7.4H3a1 1 0 0 1-1-1zM18 13a.9.9 0 0 1 .9.9v2.2h2.2a.9.9 0 0 1 0 1.8h-2.2v2.2a.9.9 0 0 1-1.8 0v-2.2h-2.2a.9.9 0 0 1 0-1.8h2.2v-2.2A.9.9 0 0 1 18 13z" />
  </svg>
);

export const PersonCheckIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="9.5" cy="7.5" r="4" />
    <path d="M2 19.5c0-3.3 2.7-6 6-6h3c1 0 1.9.2 2.7.6a6.5 6.5 0 0 0-.5 7.4H3a1 1 0 0 1-1-1zm19.7-4.8a.9.9 0 0 1 0 1.3l-4.2 4.2a.9.9 0 0 1-1.3 0l-2-2a.9.9 0 1 1 1.3-1.3l1.4 1.4 3.5-3.6a.9.9 0 0 1 1.3 0z" />
  </svg>
);

export const PersonMinusIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="9.5" cy="7.5" r="4" />
    <path d="M2 19.5c0-3.3 2.7-6 6-6h3c1 0 1.9.2 2.7.6a6.5 6.5 0 0 0-.5 7.4H3a1 1 0 0 1-1-1zM14.9 16.1h6.2a.9.9 0 0 1 0 1.8h-6.2a.9.9 0 0 1 0-1.8z" />
  </svg>
);

export const PinIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5 6 11.6 6.3 11.9a1 1 0 0 0 1.4 0C13 20.6 19 14 19 9a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
  </svg>
);

export const HouseIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M3.5 10.8 12 3.6l8.5 7.2V20.5a.5.5 0 0 1-.5.5h-4.5v-6h-7v6H4a.5.5 0 0 1-.5-.5z" />
  </svg>
);

export const CakeIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 3.5v3M4 21h16M5 21v-6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V21" />
    <path d="M5 16.5c1.2 0 1.7-1 2.8-1s1.6 1 2.8 1 1.6-1 2.8-1 1.6 1 2.8 1 1.6-1 2.8-1M8 12.5v-3h8v3" />
  </svg>
);

export const HeartIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />
  </svg>
);

export const WorkIcon = (p: P) => (
  <svg {...line(p)}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8.5 7V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18" />
  </svg>
);

export const SchoolIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="m2 9 10-5 10 5-10 5z" />
    <path d="M6 11v5c1.5 1.6 3.6 2.5 6 2.5s4.5-.9 6-2.5v-5M22 9v6" />
  </svg>
);

export const ClockIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </svg>
);

export const BookmarkIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M6 2h12a2 2 0 0 1 2 2v17.2a.8.8 0 0 1-1.3.6L12 17l-6.7 4.8a.8.8 0 0 1-1.3-.6V4a2 2 0 0 1 2-2z" />
  </svg>
);

export const GiftIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M8.5 2.5c1.4 0 2.7.8 3.5 2 .8-1.2 2.1-2 3.5-2a3 3 0 0 1 2.6 4.5H20a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1h-8V7h-2v5H3a1 1 0 0 1-1-1V9a2 2 0 0 1 2-2h1.9A3 3 0 0 1 8.5 2.5zm0 2a1 1 0 0 0 0 2.5H11c-.4-1.4-1.3-2.5-2.5-2.5zm7 0c-1.2 0-2.1 1.1-2.5 2.5h2.5a1.2 1.2 0 0 0 0-2.5zM3 14h8v8H5a2 2 0 0 1-2-2zm10 0h8v6a2 2 0 0 1-2 2h-6z" />
  </svg>
);

export const LiveVideoColor = (p: P) => (
  <svg {...base(p)}>
    <path fill="#f3425f" d="M4 5h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zm14.5 3.8 3.6-2.2c.4-.3.9 0 .9.5v9.8c0 .5-.5.8-.9.5l-3.6-2.2zM9 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fillRule="evenodd" />
  </svg>
);

export const PhotoColor = (p: P) => (
  <svg {...base(p)}>
    <path fill="#45bd62" d="M7 3h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path fill="#45bd62" opacity=".5" d="M3 7v12a2 2 0 0 0 2 2h12v-1.5H5a.5.5 0 0 1-.5-.5V7z" />
    <path fill="#fff" d="M7 15.5 11 10l3 3.6 2-2.4 3.6 4.3z" />
    <circle cx="16" cy="7" r="1.6" fill="#fff" />
  </svg>
);

export const FeelingColor = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="10" fill="#f7b928" />
    <circle cx="12" cy="12" r="7.4" fill="#fff" />
    <circle cx="9.3" cy="10" r="1.2" fill="#f7b928" />
    <circle cx="14.7" cy="10" r="1.2" fill="#f7b928" />
    <path d="M8.3 13.4a4 4 0 0 0 7.4 0z" fill="#f7b928" />
  </svg>
);

export const TagPeopleColor = (p: P) => (
  <svg {...base(p)}>
    <circle cx="9" cy="7.5" r="4.2" fill="#1877f2" />
    <path fill="#1877f2" d="M1.5 19.8c0-3.4 2.7-6.1 6.1-6.1h2.8c3.4 0 6.1 2.7 6.1 6.1v.7a.9.9 0 0 1-.9.9H2.4a.9.9 0 0 1-.9-.9z" />
    <path fill="#1877f2" d="M19 3.5a.8.8 0 0 1 .8.8v1.9h1.9a.8.8 0 0 1 0 1.6h-1.9v1.9a.8.8 0 0 1-1.6 0V7.8h-1.9a.8.8 0 0 1 0-1.6h1.9V4.3a.8.8 0 0 1 .8-.8z" />
  </svg>
);

export const CheckInColor = (p: P) => (
  <svg {...base(p)}>
    <path fill="#f5533d" d="M12 1.5a7.7 7.7 0 0 0-7.7 7.7c0 5.6 6.7 12.6 7 12.9.4.4 1 .4 1.4 0 .3-.3 7-7.3 7-12.9A7.7 7.7 0 0 0 12 1.5zm0 10.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
  </svg>
);

export const LifeUpdateColor = (p: P) => (
  <svg {...base(p)}>
    <path fill="#1877f2" d="M4 2.5a1 1 0 0 1 1 1v.3c3.7-1.6 6.6 1.6 11.5-.2a.8.8 0 0 1 1.1.8v8.4a1 1 0 0 1-.6.9c-5.1 2-8.2-1.2-12 .4v7.4a1 1 0 0 1-2 0V3.5a1 1 0 0 1 1-1z" />
  </svg>
);
