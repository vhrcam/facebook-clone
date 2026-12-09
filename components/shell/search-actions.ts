"use server";

import { memberCount, privacyName } from "@/components/groups/format";
import { clearSearches, recentSearches, recordSearch, removeRecent, searchPeople, suggestGroups, suggestPages, type Hit, type SearchEntry } from "@/lib/search";
import { currentUser } from "@/lib/session";

export async function typeahead(q: string): Promise<Hit[]> {
  const user = await currentUser();
  const [people, pages, groups] = await Promise.all([searchPeople(user.id, q, 6), suggestPages(user.id, q), suggestGroups(user.id, q)]);
  const ranked: { score: number; hit: Hit }[] = [
    ...people.map((p) => ({
      score: p.rel === "self" || p.rel === "friends" ? 3 : p.mutual ? 2 : 1,
      hit: {
        kind: "person" as const,
        ...p.user,
        detail: p.rel === "friends" ? "Friend" : p.mutual ? `${p.mutual} mutual friend${p.mutual === 1 ? "" : "s"}` : (p.city ?? ""),
      },
    })),
    ...pages.map((p) => ({
      score: p.mine ? 3 : 1,
      hit: { kind: "page" as const, id: p.id, slug: p.slug, name: p.name, avatar: p.avatar, detail: `Page · ${p.category}` },
    })),
    ...groups.map((g) => ({
      score: g.joined ? 3 : 1,
      hit: {
        kind: "group" as const,
        id: g.id,
        slug: g.slug,
        name: g.name,
        cover: g.cover,
        detail: `${privacyName(g.privacy)} · ${g.joined ? "You're a member" : memberCount(g.members)}`,
      },
    })),
  ];
  const start = q.trim().toLowerCase();
  return ranked
    .map((r, order) => ({ ...r, order, score: r.score + Number(r.hit.name.toLowerCase().startsWith(start)) }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 8)
    .map((r) => r.hit);
}

export async function getRecent() {
  const user = await currentUser();
  return recentSearches(user.id);
}

export async function remember(entry: SearchEntry) {
  const user = await currentUser();
  await recordSearch(user.id, entry);
}

export async function forget(id: string) {
  const user = await currentUser();
  await removeRecent(user.id, id);
}

export async function clearAll() {
  const user = await currentUser();
  await clearSearches(user.id);
}
