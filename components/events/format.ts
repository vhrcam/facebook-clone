const clock = (d: Date) => d.toLocaleTimeString("en-US", d.getMinutes() ? { hour: "numeric", minute: "2-digit" } : { hour: "numeric" });

export function cardDate(ms: number) {
  const d = new Date(ms);
  return `${d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at ${clock(d)}`.toUpperCase();
}

export function fullDate(start: number, end: number | null) {
  const s = new Date(start);
  const day = s.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  if (!end) return `${day} at ${clock(s)}`;
  const e = new Date(end);
  if (s.toDateString() === e.toDateString()) return `${day} at ${clock(s)} – ${clock(e)}`;
  return `${day} at ${clock(s)} – ${e.toLocaleDateString("en-US", { month: "long", day: "numeric" })} at ${clock(e)}`;
}

export function duration(start: number, end: number | null) {
  if (!end || end <= start) return null;
  const hours = Math.round((end - start) / 3_600_000);
  if (hours < 1) return `${Math.round((end - start) / 60_000)} min`;
  return hours < 24 ? `${hours} hr` : `${Math.round(hours / 24)} days`;
}

export const dateBlock = (ms: number) => {
  const d = new Date(ms);
  return { month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(), day: d.getDate() };
};

export const privacyText = (privacy: string, hostFirst: string) =>
  privacy === "private"
    ? { title: "Private", text: "Only people who are invited" }
    : privacy === "friends"
      ? { title: "Friends", text: `Friends of ${hostFirst}` }
      : { title: "Public", text: "Anyone on or off Facebook" };
