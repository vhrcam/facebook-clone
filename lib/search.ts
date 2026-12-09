import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";
import { friendIds, mutualMany, relationship, type Relationship } from "./friends";
import { mediaUrl } from "./media";
import { CARD_COLUMNS, getUsers, toCard, type UserCard } from "./users";

export type PersonResult = { user: UserCard; rel: Relationship; mutual: number; city: string | null; work: string | null };
export type Recent = { id: string; query: string | null; hit: Hit | null; at: number };
export type SearchEntry = { query?: string; targetId?: string; pageId?: string; groupId?: string };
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

export async function recordSearch(userId: string, entry: SearchEntry) {
  const target = entry.targetId ?? null;
  const page = entry.pageId ?? null;
  const group = entry.groupId ?? null;
  const query = target || page || group ? null : entry.query?.trim().slice(0, 100) || null;
  if (!query && !target && !page && !group) return;
  await run(
    `delete from recent_searches where user_id = ? and coalesce(target_id, '') = ? and coalesce(page_id, '') = ?
       and coalesce(group_id, '') = ? and coalesce(lower(query), '') = ?`,
    [userId, target ?? "", page ?? "", group ?? "", query?.toLowerCase() ?? ""],
  );
  await run("insert into recent_searches (id, user_id, query, target_id, page_id, group_id, searched_at) values (?, ?, ?, ?, ?, ?, ?)", [
    randomUUID(),
    userId,
    query,
    target,
    page,
    group,
    Date.now(),
  ]);
}

export async function recentSearches(userId: string, limit = 8): Promise<Recent[]> {
  const { rows } = await run(
    `select r.id, r.query, r.target_id, r.searched_at, pg.id as page_id, pg.slug as page_slug, pg.name as page_name, pg.avatar_id as page_avatar,
       g.id as group_id, g.slug as group_slug, g.name as group_name, g.cover_id as group_cover
     from recent_searches r left join pages pg on pg.id = r.page_id left join groups g on g.id = r.group_id
     where r.user_id = ? order by r.searched_at desc limit ?`,
    [userId, limit],
  );
  const users = await getUsers(rows.map((r) => r.target_id as string).filter(Boolean));
  return rows.map((r) => {
    const user = r.target_id ? users.get(r.target_id as string) : undefined;
    const hit: Hit | null = user
      ? { kind: "person", ...user }
      : r.page_id
        ? { kind: "page", id: r.page_id as string, slug: r.page_slug as string, name: r.page_name as string, avatar: mediaUrl(r.page_avatar as string | null) }
        : r.group_id
          ? { kind: "group", id: r.group_id as string, slug: r.group_slug as string, name: r.group_name as string, cover: mediaUrl(r.group_cover as string | null) }
          : null;
    return { id: r.id as string, query: (r.query as string | null) ?? null, hit, at: Number(r.searched_at) };
  });
}

export async function searchHistory(userId: string) {
  const [items, { rows }] = await Promise.all([recentSearches(userId, 300), run("select cast(strftime('%s', 'now') as integer) * 1000 as now")]);
  return { items, now: Number(rows[0].now) };
}

export async function clearSearches(userId: string) {
  await run("delete from recent_searches where user_id = ?", [userId]);
}

export async function removeRecent(userId: string, id: string) {
  await run("delete from recent_searches where user_id = ? and id = ?", [userId, id]);
}
