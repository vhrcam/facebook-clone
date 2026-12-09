import { callSummary } from "@/components/calls/summary";
import type { Message, Person, Thread } from "@/lib/messages";

const MIN = 60_000;
const DAY = 86_400_000;

export function chatTitle(t: Pick<Thread, "group" | "name" | "people">) {
  if (t.name) return t.name;
  return t.group ? t.people.map((p) => p.firstName).join(", ") : (t.people[0]?.name ?? "");
}

export function eventText(m: Message, meId: string) {
  const who = m.senderId === meId ? "You" : (m.sender?.firstName ?? "Someone");
  if (m.kind === "created") return `${who} created the group.`;
  if (m.kind === "named") return m.text ? `${who} named the group ${m.text}.` : `${who} removed the group name.`;
  if (m.kind === "added") return `${who} added ${m.target?.id === meId ? "you" : (m.target?.firstName ?? "someone")} to the group.`;
  if (m.kind === "left") return `${who} left the group.`;
  if (m.kind === "icon") return `${who} changed the group photo.`;
  return null;
}

export const isEvent = (m: Message) => m.kind !== "text" && m.kind !== "like" && m.kind !== "photo" && m.kind !== "sticker" && m.kind !== "gif" && m.kind !== "audio" && m.kind !== "call";

export function preview(m: Message, meId: string, other: { firstName: string }, group = false) {
  const event = eventText(m, meId);
  if (event) return event;
  const mine = m.senderId === meId;
  const name = mine ? "You" : group ? (m.sender?.firstName ?? other.firstName) : other.firstName;
  if (m.kind === "photo") return `${name} sent a photo.`;
  if (m.kind === "sticker") return `${name} sent a sticker.`;
  if (m.kind === "gif") return `${name} sent a GIF.`;
  if (m.kind === "audio") return `${name} sent a voice message.`;
  if (m.kind === "call") return m.call ? callSummary(m.call, mine, other.firstName) : "Call";
  const body = m.kind === "like" ? "👍" : (m.text ?? "");
  return mine || group ? `${name}: ${body}` : body;
}

export const peerOf = (p: Person) => ({ id: p.id, name: p.name, username: p.username, avatar: p.avatar });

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
