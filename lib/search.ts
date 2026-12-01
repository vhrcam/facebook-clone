import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";
import { friendIds, mutualMany, relationship, type Relationship } from "./friends";
import { CARD_COLUMNS, getUsers, toCard, type UserCard } from "./users";

export type PersonResult = { user: UserCard; rel: Relationship; mutual: number; city: string | null; work: string | null };
export type Recent = { id: string; query: string | null; user: UserCard | null };

export async function searchPeople(viewerId: string, q: string, limit = 20): Promise<PersonResult[]> {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 4);
  if (!words.length) return [];
  const where = words.map(() => "(lower(first_name) like ? or lower(last_name) like ? or lower(first_name || ' ' || last_name) like ?)").join(" and ");
  const args = words.flatMap((w) => [`${w}%`, `${w}%`, `% ${w}%`]);
  const { rows } = await run(`select ${CARD_COLUMNS}, city, work from users where ${where} limit 200`, args);
  const ids = rows.map((r) => r.id as string);
  const [mine, mutual] = await Promise.all([friendIds(viewerId), mutualMany(viewerId, ids, 0)]);
  const friends = new Set(mine);
  const ranked = rows
    .map((r) => ({ row: r, id: r.id as string }))
    .sort((a, b) => {
      const fa = Number(friends.has(b.id)) - Number(friends.has(a.id));
      if (fa) return fa;
      return (mutual.get(b.id)?.count ?? 0) - (mutual.get(a.id)?.count ?? 0);
    })
    .slice(0, limit);
  return Promise.all(
    ranked.map(async ({ row, id }) => ({
      user: toCard(row),
      rel: id === viewerId ? "self" : friends.has(id) ? "friends" : await relationship(viewerId, id),
      mutual: id === viewerId ? 0 : (mutual.get(id)?.count ?? 0),
      city: (row.city as string | null) ?? null,
      work: (row.work as string | null) ?? null,
    })),
  );
}

export async function recordSearch(userId: string, entry: { query?: string; targetId?: string }) {
  const query = entry.targetId ? null : entry.query?.trim().slice(0, 100) || null;
  if (!query && !entry.targetId) return;
  await run("delete from recent_searches where user_id = ? and coalesce(target_id, '') = ? and coalesce(lower(query), '') = ?", [
    userId,
    entry.targetId ?? "",
    query?.toLowerCase() ?? "",
  ]);
  await run("insert into recent_searches (id, user_id, query, target_id, searched_at) values (?, ?, ?, ?, ?)", [
    randomUUID(),
    userId,
    query,
    entry.targetId ?? null,
    Date.now(),
  ]);
}

export async function recentSearches(userId: string, limit = 8): Promise<Recent[]> {
  const { rows } = await run("select id, query, target_id from recent_searches where user_id = ? order by searched_at desc limit ?", [userId, limit]);
  const users = await getUsers(rows.map((r) => r.target_id as string).filter(Boolean));
  return rows.map((r) => ({
    id: r.id as string,
    query: (r.query as string | null) ?? null,
    user: r.target_id ? (users.get(r.target_id as string) ?? null) : null,
  }));
}

export async function removeRecent(userId: string, id: string) {
  await run("delete from recent_searches where user_id = ? and id = ?", [userId, id]);
}
