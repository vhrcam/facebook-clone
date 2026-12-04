import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (p: P) => ({ viewBox: "0 0 20 20", width: 20, height: 20, fill: "currentColor", "aria-hidden": true, ...p });

export function GroupFeedIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3.5 2h13A1.5 1.5 0 0 1 18 3.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 16.5v-13A1.5 1.5 0 0 1 3.5 2zm1 2.5v4h5v-4zm7 .25v1.5h4v-1.5zm0 2.75v1.5h4V7.5zm-7 3.5v1.5h11V11zm0 3v1.5h11V14z" />
    </svg>
  );
}

export function CompassIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zm3.9 4.6-5.3 2.2a.6.6 0 0 0-.3.3l-2.2 5.3c-.2.5.3 1 .8.8l5.3-2.2a.6.6 0 0 0 .3-.3l2.2-5.3c.2-.5-.3-1-.8-.8zM10 8.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z" />
    </svg>
  );
}

export function GroupsIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M10 3.5a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5zm-5.75 1.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zm11.5 0a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM10 10.25c2.9 0 4.75 1.5 4.75 3.75v1.25c0 .4-.35.75-.75.75H6a.75.75 0 0 1-.75-.75V14c0-2.25 1.85-3.75 4.75-3.75zm-5.9.45c.5 0 .95.05 1.35.15A4.8 4.8 0 0 0 4.25 14v.75H1.6a.6.6 0 0 1-.6-.6v-.65c0-1.65 1.25-2.8 3.1-2.8zm11.8 0c1.85 0 3.1 1.15 3.1 2.8v.65a.6.6 0 0 1-.6.6h-2.65V14c0-1.25-.45-2.3-1.2-3.15.4-.1.85-.15 1.35-.15z" />
    </svg>
  );
}

export function ShareIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M11 3.2c0-.6.7-.9 1.1-.5l6 5.6c.3.3.3.8 0 1.1l-6 5.6c-.4.4-1.1.1-1.1-.5V11.7c-3.6.1-6 1.2-7.6 3.8-.3.5-1.1.3-1.1-.3.2-4.8 3.1-8 8.7-8.6z" />
    </svg>
  );
}

export function PollIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 3h2.5v14H4zm4.75 5h2.5v9h-2.5zM13.5 11H16v6h-2.5z" />
    </svg>
  );
}

export function AnonymousIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M6.2 3.5h7.6l1.4 5H16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2h.8zM6.5 11.5a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5zm7 0a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5zM8.8 13.4c.8-.5 1.6-.5 2.4 0l-.4 1.1c-.4-.2-1.2-.2-1.6 0z" />
    </svg>
  );
}
