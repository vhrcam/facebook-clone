export function EyeIcon({ width = 16, height = 16 }: { width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={width} height={height} fill="currentColor" aria-hidden>
      <path d="M10 4c4.2 0 7.3 3.1 8.6 5.4.2.4.2.8 0 1.2C17.3 12.9 14.2 16 10 16s-7.3-3.1-8.6-5.4a1.2 1.2 0 0 1 0-1.2C2.7 7.1 5.8 4 10 4zm0 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0 1.75a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5z" />
    </svg>
  );
}

export function LiveIcon({ width = 20, height = 20 }: { width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={width} height={height} fill="currentColor" aria-hidden>
      <circle cx="12" cy="12" r="2.6" />
      <path d="M7.4 7.3a1 1 0 0 1 0 1.4 4.7 4.7 0 0 0 0 6.6 1 1 0 1 1-1.4 1.4 6.7 6.7 0 0 1 0-9.4 1 1 0 0 1 1.4 0zm9.2 0a1 1 0 0 1 1.4 0 6.7 6.7 0 0 1 0 9.4 1 1 0 0 1-1.4-1.4 4.7 4.7 0 0 0 0-6.6 1 1 0 0 1 0-1.4zM4.6 4.5a1 1 0 0 1 0 1.4 8.6 8.6 0 0 0 0 12.2 1 1 0 1 1-1.4 1.4 10.6 10.6 0 0 1 0-15 1 1 0 0 1 1.4 0zm14.8 0a1 1 0 0 1 1.4 0 10.6 10.6 0 0 1 0 15 1 1 0 1 1-1.4-1.4 8.6 8.6 0 0 0 0-12.2 1 1 0 0 1 0-1.4z" />
    </svg>
  );
}

export function LivePill() {
  return <span className="rounded bg-[#e41e3f] px-1.5 py-0.5 text-[13px] font-bold uppercase leading-4 tracking-wide text-white">Live</span>;
}

export function DarkPill({ children }: { children: React.ReactNode }) {
  return <span className="flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[13px] font-semibold leading-4 text-white">{children}</span>;
}

export const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
