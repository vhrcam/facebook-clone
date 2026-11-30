const S = 36;

export const MetaAIIcon = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <defs>
      <linearGradient id="mai" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#0866ff" />
        <stop offset=".5" stopColor="#a033ff" />
        <stop offset="1" stopColor="#ff5c87" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="18" r="12.5" fill="none" stroke="url(#mai)" strokeWidth="5.5" />
  </svg>
);

export const FriendsColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <circle cx="23.5" cy="11.5" r="5" fill="#5bc0f8" />
    <path d="M16 27c0-4.7 3.4-8 7.5-8s7.5 3.3 7.5 8v1H16z" fill="#5bc0f8" />
    <circle cx="13" cy="12.5" r="6" fill="#1877f2" />
    <path d="M3 29c0-5.6 4.4-9.5 10-9.5s10 3.9 10 9.5v1.5H3z" fill="#1877f2" />
  </svg>
);

export const MemoriesColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <path d="M18 4a14 14 0 1 1-12.7 8.1" fill="none" stroke="#1877f2" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M3 5.5l2.4 7.6 7.4-2.6" fill="none" stroke="#1877f2" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 10.5V19l5.5 3.5" fill="none" stroke="#5bc0f8" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SavedColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <defs>
      <linearGradient id="sav" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c03ce6" />
        <stop offset="1" stopColor="#8b4cf7" />
      </linearGradient>
    </defs>
    <path d="M9 3h18a2 2 0 0 1 2 2v27.5a1 1 0 0 1-1.6.8L18 26.5l-9.4 6.8a1 1 0 0 1-1.6-.8V5a2 2 0 0 1 2-2z" fill="url(#sav)" />
  </svg>
);

export const GroupsColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <circle cx="18" cy="18" r="17" fill="#1877f2" />
    <circle cx="18" cy="13" r="4" fill="#fff" />
    <path d="M11.5 25c0-3.8 2.9-6.5 6.5-6.5s6.5 2.7 6.5 6.5z" fill="#fff" />
    <circle cx="9.5" cy="15.5" r="2.8" fill="#fff" opacity=".85" />
    <path d="M4.8 24c0-2.8 2-4.8 4.7-4.8 1 0 1.8.3 2.5.7a8.6 8.6 0 0 0-1.7 4.1z" fill="#fff" opacity=".85" />
    <circle cx="26.5" cy="15.5" r="2.8" fill="#fff" opacity=".85" />
    <path d="M31.2 24c0-2.8-2-4.8-4.7-4.8-1 0-1.8.3-2.5.7a8.6 8.6 0 0 1 1.7 4.1z" fill="#fff" opacity=".85" />
  </svg>
);

export const ReelsColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <defs>
      <linearGradient id="rls" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff8a3d" />
        <stop offset="1" stopColor="#ff3d6e" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="30" height="30" rx="8" fill="url(#rls)" />
    <path d="M3 11.5h30M11 3.5l4 8M19.5 3.5l4 8" stroke="#fff" strokeWidth="2" opacity=".9" />
    <path d="M15 16.5v10l8.5-5z" fill="#fff" />
  </svg>
);

export const MarketplaceColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <path d="M6 15.5h24V31a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#1877f2" />
    <path d="M14.5 33v-8.5h7V33z" fill="#fff" opacity=".9" />
    <path d="M7 4h22l4 8.5a4.4 4.4 0 0 1-8.1 2.4 5 5 0 0 1-4.4 2.4h-1a5 5 0 0 1-4.4-2.4A4.4 4.4 0 0 1 3 12.5z" fill="#5bc0f8" />
  </svg>
);

export const FeedsColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <rect x="3" y="4" width="26" height="22" rx="4" fill="#5bc0f8" />
    <path d="M8 10.5h16M8 15.5h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="25" cy="25" r="8.5" fill="#1877f2" stroke="#fff" strokeWidth="2" />
    <path d="M25 20.5V25l2.8 1.8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

export const DatingColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <defs>
      <linearGradient id="dat" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff4f6d" />
        <stop offset="1" stopColor="#b33cf0" />
      </linearGradient>
    </defs>
    <path d="M18 32S3 23.5 3 13a8 8 0 0 1 15-3.9A8 8 0 0 1 33 13c0 10.5-15 19-15 19z" fill="url(#dat)" />
  </svg>
);

export const BirthdayColor = () => (
  <svg viewBox="0 0 36 36" width={S} height={S} aria-hidden>
    <rect x="5" y="15" width="26" height="17" rx="3" fill="#1877f2" />
    <rect x="3" y="10" width="30" height="7" rx="2" fill="#5bc0f8" />
    <path d="M16 10h4v22h-4z" fill="#ff4f6d" />
    <path d="M18 10c-3-6-9-6-9-2.5S14 10 18 10zm0 0c3-6 9-6 9-2.5S22 10 18 10z" fill="#ff4f6d" />
  </svg>
);
