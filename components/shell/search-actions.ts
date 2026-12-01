"use server";

import { recentSearches, recordSearch, removeRecent, searchPeople } from "@/lib/search";
import { currentUser } from "@/lib/session";

export async function typeahead(q: string) {
  const user = await currentUser();
  const people = await searchPeople(user.id, q, 6);
  return people.map((p) => ({
    ...p.user,
    detail: p.rel === "friends" ? "Friend" : p.mutual ? `${p.mutual} mutual friend${p.mutual === 1 ? "" : "s"}` : (p.city ?? ""),
  }));
}

export async function getRecent() {
  const user = await currentUser();
  return recentSearches(user.id);
}

export async function remember(entry: { query?: string; targetId?: string }) {
  const user = await currentUser();
  await recordSearch(user.id, entry);
}

export async function forget(id: string) {
  const user = await currentUser();
  await removeRecent(user.id, id);
}
