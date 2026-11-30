const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

const clock = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const monthDay = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });

export function fbTime(ms: number, now = Date.now()) {
  const diff = now - ms;
  const d = new Date(ms);
  if (diff < MIN) return "Just now";
  if (diff < HOUR) return `${Math.floor(diff / MIN)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  if (diff < 2 * DAY) return `Yesterday at ${clock(d)}`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)} days ago`;
  if (d.getFullYear() === new Date(now).getFullYear()) return `${monthDay(d)} at ${clock(d)}`;
  return `${monthDay(d)}, ${d.getFullYear()}`;
}

export function fbAgo(ms: number, now = Date.now()) {
  const diff = now - ms;
  if (diff < MIN) return "Just now";
  if (diff < HOUR) return `${Math.floor(diff / MIN)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)}d`;
  if (diff < 52 * WEEK) return `${Math.floor(diff / WEEK)}w`;
  return `${Math.floor(diff / (365 * DAY))}y`;
}

export function fbFull(ms: number) {
  const d = new Date(ms);
  return `${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} at ${clock(d)}`;
}

export function fbDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
