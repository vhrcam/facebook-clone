import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";
import { friendIds, mutualMany, relationship, type Relationship } from "./friends";
import { mediaUrl } from "./media";
import { CARD_COLUMNS, getUsers, toCard, type UserCard } from "./users";

export type PersonResult = { user: UserCard; rel: Relationship; mutual: number; city: string | null; work: string | null };
export type Recent = { id: string; query: string | null; user: UserCard | null };
export type Hit =
  | { kind: "person"; id: string; name: string; username: string; avatar: string | null; detail?: string }
  | { kind: "page"; id: string; slug: string; name: string; avatar: string | null; detail?: string }
  | { kind: "group"; id: string; slug: string; name: string; cover: string | null; detail?: string };
export type PageHit = { id: string; slug: string; name: string; category: string; avatar: string | null; mine: boolean };
export type GroupHit = { id: string; slug: string; name: string; privacy: string; cover: string | null; members: number; joined: boolean };

const terms = (q: string) => q.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 4);
const nameLike = (column: string, words: string[]) => words.map(() => `(lower(${column}) like ? or lower(${column}) like ?)`).join(" and ");
const likeArgs = (words: string[]) => words.flatMap((w) => [`${w}%`, `% ${w}%`]);

export async function suggestPages(viewerId: string, q: string, limit = 4): Promise<PageHit[]> {
  const words = terms(q);
  if (!words.length) return [];
  const { rows } = await run(
    `select pg.id, pg.slug, pg.name, pg.category, pg.avatar_id,
       pg.owner_id = ? or exists (select 1 from page_follows f where f.page_id = pg.id and f.user_id = ?) as mine,
       (select count(*) from page_follows f where f.page_id = pg.id) as followers
     from pages pg where ${nameLike("pg.name", words)}
     order by mine desc, followers desc limit ?`,
    [viewerId, viewerId, ...likeArgs(words), limit],
  );
  return rows.map((r) => ({
    id: r.id as string,
    slug: r.slug as string,
    name: r.name as string,
    category: r.category as string,
    avatar: mediaUrl(r.avatar_id as string | null),
    mine: Boolean(r.mine),
  }));
}

export async function suggestGroups(viewerId: string, q: string, limit = 4): Promise<GroupHit[]> {
  const words = terms(q);
  if (!words.length) return [];
  const { rows } = await run(
    `select g.id, g.slug, g.name, g.privacy, g.cover_id,
       exists (select 1 from group_members m where m.group_id = g.id and m.user_id = ?) as joined,
       (select count(*) from group_members m where m.group_id = g.id) as members
     from groups g where ${nameLike("g.name", words)}
     order by joined desc, members desc limit ?`,
    [viewerId, ...likeArgs(words), limit],
  );
  return rows.map((r) => ({
    id: r.id as string,
    slug: r.slug as string,
    name: r.name as string,
    privacy: r.privacy as string,
    cover: mediaUrl(r.cover_id as string | null),
    members: Number(r.members),
    joined: Boolean(r.joined),
  }));
}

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
