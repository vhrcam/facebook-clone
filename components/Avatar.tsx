import Image from "next/image";

type Props = {
  user: { name: string; avatar: string | null };
  size?: number;
  online?: boolean;
  story?: boolean;
  className?: string;
};

export function Silhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`bg-btn ${className ?? ""}`} aria-hidden>
      <circle cx="50" cy="39" r="18" className="fill-muted/60" />
      <path d="M16 100c0-22 15-35 34-35s34 13 34 35z" className="fill-muted/60" />
    </svg>
  );
}

export function Avatar({ user, size = 40, online, story, className }: Props) {
  const dot = Math.max(10, Math.round(size * 0.27));
  return (
    <span
      className={`relative inline-block shrink-0 rounded-full ${story ? "ring-[3px] ring-blue ring-offset-2 ring-offset-card" : ""} ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      {user.avatar ? (
        <Image src={user.avatar} alt={user.name} width={size} height={size} className="h-full w-full rounded-full object-cover" />
      ) : (
        <Silhouette className="h-full w-full rounded-full" />
      )}
      <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_var(--shadow)]" />
      {online && (
        <span
          className="absolute rounded-full border-2 border-card bg-green"
          style={{ width: dot, height: dot, right: size > 48 ? size * 0.04 : -1, bottom: size > 48 ? size * 0.04 : -1 }}
        />
      )}
    </span>
  );
}
