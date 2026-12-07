export type LifeEvent = { kind: string; title: string; date: string | null };

export type LifeKind = { key: string; group: string; label: string; icon: string; ask: string; title: (v: string) => string };

export const LIFE_EVENTS: LifeKind[] = [
  { key: "job", group: "Work", label: "New job", icon: "💼", ask: "Where are you working?", title: (v) => `Started a new job at ${v}` },
  { key: "promotion", group: "Work", label: "Promotion", icon: "📈", ask: "Where did you get promoted?", title: (v) => `Got promoted at ${v}` },
  { key: "retired", group: "Work", label: "Retirement", icon: "🏖️", ask: "Where did you retire from?", title: (v) => `Retired from ${v}` },
  { key: "school", group: "Education", label: "New school", icon: "🎒", ask: "Where are you studying?", title: (v) => `Started school at ${v}` },
  { key: "graduated", group: "Education", label: "Graduation", icon: "🎓", ask: "Where did you graduate from?", title: (v) => `Graduated from ${v}` },
  { key: "relationship", group: "Relationship", label: "New relationship", icon: "❤️", ask: "Who are you in a relationship with?", title: (v) => `In a relationship with ${v}` },
  { key: "engaged", group: "Relationship", label: "Engagement", icon: "💍", ask: "Who are you engaged to?", title: (v) => `Engaged to ${v}` },
  { key: "married", group: "Relationship", label: "Marriage", icon: "💒", ask: "Who did you marry?", title: (v) => `Married ${v}` },
  { key: "moved", group: "Home & living", label: "Moved", icon: "🏡", ask: "Where did you move?", title: (v) => `Moved to ${v}` },
  { key: "home", group: "Home & living", label: "New home", icon: "🔑", ask: "Where's your new home?", title: (v) => `Bought a home in ${v}` },
  { key: "baby", group: "Family", label: "New child", icon: "👶", ask: "What's the baby's name?", title: (v) => `Welcomed ${v}` },
  { key: "pet", group: "Family", label: "New pet", icon: "🐾", ask: "What's your pet's name?", title: (v) => `Got a new pet named ${v}` },
  { key: "travel", group: "Travel", label: "Travel", icon: "✈️", ask: "Where did you go?", title: (v) => `Traveled to ${v}` },
  { key: "custom", group: "Create your own", label: "Create your own", icon: "⭐", ask: "Title", title: (v) => v },
];

export const lifeKind = (key: string) => LIFE_EVENTS.find((k) => k.key === key) ?? null;

export function parseLifeEvent(raw: unknown): LifeEvent | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const e = JSON.parse(raw);
    const title = typeof e?.title === "string" ? e.title.trim().slice(0, 120) : "";
    const date = typeof e?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : null;
    return lifeKind(e?.kind) && title ? { kind: e.kind, title, date } : null;
  } catch {
    return null;
  }
}

export const lifeDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
};
