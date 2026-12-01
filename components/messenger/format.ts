import type { Message, Person } from "@/lib/messages";

const MIN = 60_000;
const DAY = 86_400_000;

export function preview(m: Message, meId: string, other: { firstName: string }) {
  const mine = m.senderId === meId;
  if (m.kind === "photo") return mine ? "You sent a photo." : `${other.firstName} sent a photo.`;
  const body = m.kind === "like" ? "👍" : (m.text ?? "");
  return mine ? `You: ${body}` : body;
}

export function presence(p: Person, now = Date.now()) {
  if (p.online) return "Active now";
  if (!p.activeAt || now - p.activeAt > DAY) return null;
  const mins = Math.max(1, Math.floor((now - p.activeAt) / MIN));
  return `Active ${mins < 60 ? `${mins}m` : `${Math.floor(mins / 60)}h`} ago`;
}

const clock = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function stamp(ms: number, now = Date.now()) {
  const d = new Date(ms);
  if (d.toDateString() === new Date(now).toDateString()) return clock(d);
  if (now - ms < 6 * DAY) return `${d.toLocaleDateString("en-US", { weekday: "short" })} ${clock(d)}`;
  const year = d.getFullYear() === new Date(now).getFullYear() ? {} : { year: "numeric" as const };
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...year })}, ${clock(d)}`;
}

export const newChat = () => window.dispatchEvent(new Event("new-chat"));
