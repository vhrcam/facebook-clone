import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { placeholders, run } from "./db";
import { mediaUrl } from "./media";
import { notify, unnotify } from "./notifications";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type PageCard = { id: string; slug: string; name: string; category: string; avatar: string | null; cover: string | null; followers: number };
export type PageDetails = {
  bio: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  price: string | null;
};
export type Page = PageCard & PageDetails & { ownerId: string; createdAt: number; own: boolean; following: boolean; invited: boolean };
export type SuggestedPage = PageCard & { friends: UserCard[]; friendCount: number };
export type Follower = UserCard & { friend: boolean; followedAt: number };

const COLUMNS = `pg.id, pg.slug, pg.name, pg.category, pg.avatar_id, pg.cover_id,
  (select count(*) from page_follows f where f.page_id = pg.id) as followers`;
const FRIENDS_OF = "(select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)";
const USER_COLUMNS = CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ");
const FOLLOWING = "exists (select 1 from page_follows f where f.page_id = pg.id and f.user_id = ?1)";
const DETAILS = ["bio", "website", "phone", "email", "address", "hours", "price"] as const;

const toPageCard = (r: Row): PageCard => ({
  id: r.id as string,
  slug: r.slug as string,
  name: r.name as string,
  category: r.category as string,
  avatar: mediaUrl(r.avatar_id as string | null),
  cover: mediaUrl(r.cover_id as string | null),
  followers: Number(r.followers),
});

export async function getPage(slug: string, viewerId: string): Promise<Page | null> {
  const { rows } = await run(
    `select ${COLUMNS}, pg.${DETAILS.join(", pg.")}, pg.owner_id, pg.created_at, ${FOLLOWING} as following,
       exists (select 1 from page_invites i where i.page_id = pg.id and i.user_id = ?1) as invited
     from pages pg where pg.slug = ?2`,
    [viewerId, slug],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    ...toPageCard(r),
    ...(Object.fromEntries(DETAILS.map((k) => [k, (r[k] as string | null) || null])) as PageDetails),
    ownerId: r.owner_id as string,
    createdAt: Number(r.created_at),
    own: r.owner_id === viewerId,
    following: Boolean(r.following),
    invited: Boolean(r.invited),
  };
}

export async function pageById(id: string) {
  const { rows } = await run(`select ${COLUMNS}, pg.owner_id from pages pg where pg.id = ?`, [id]);
  return rows[0] ? { ...toPageCard(rows[0]), ownerId: rows[0].owner_id as string } : null;
}

export async function isPageOwner(pageId: string, userId: string) {
  const { rows } = await run("select 1 from pages where id = ? and owner_id = ?", [pageId, userId]);
  return rows.length > 0;
}

export async function ownedPages(userId: string): Promise<PageCard[]> {
  const { rows } = await run(`select ${COLUMNS} from pages pg where pg.owner_id = ? order by pg.created_at desc`, [userId]);
  return rows.map(toPageCard);
}

export async function followedPages(userId: string): Promise<(PageCard & { followedAt: number })[]> {
  const { rows } = await run(
    `select ${COLUMNS}, x.created_at as followed_at from page_follows x join pages pg on pg.id = x.page_id
     where x.user_id = ? order by x.created_at desc`,
    [userId],
  );
  return rows.map((r) => ({ ...toPageCard(r), followedAt: Number(r.followed_at) }));
}

async function friendFollowers(viewerId: string, pageIds: string[], per = 3) {
  const out = new Map<string, { users: UserCard[]; count: number }>();
  if (!pageIds.length) return out;
  const { rows } = await run(
    `select f.page_id, ${USER_COLUMNS} from page_follows f join users u on u.id = f.user_id
     where f.user_id in ${FRIENDS_OF} and f.page_id in (${placeholders(pageIds.length)}) order by f.created_at desc`,
    [viewerId, ...pageIds],
  );
  for (const r of rows) {
    const entry = out.get(r.page_id as string) ?? { users: [], count: 0 };
    if (entry.users.length < per) entry.users.push(toCard(r));
    entry.count++;
    out.set(r.page_id as string, entry);
  }
  return out;
}

export async function suggestedPages(viewerId: string, limit = 24): Promise<SuggestedPage[]> {
  const { rows } = await run(
    `select ${COLUMNS},
       (select count(*) from page_follows f where f.page_id = pg.id and f.user_id in ${FRIENDS_OF}) as friend_count
     from pages pg where pg.owner_id != ?1 and not ${FOLLOWING}
     order by friend_count desc, followers desc, pg.created_at desc limit ?2`,
    [viewerId, limit],
  );
  const friends = await friendFollowers(viewerId, rows.map((r) => r.id as string));
  return rows.map((r) => ({
    ...toPageCard(r),
    friends: friends.get(r.id as string)?.users ?? [],
    friendCount: friends.get(r.id as string)?.count ?? 0,
  }));
}

export async function searchPages(q: string, viewerId: string, limit = 20) {
  const like = `%${q.trim().toLowerCase()}%`;
  const { rows } = await run(
    `select ${COLUMNS}, ${FOLLOWING} as following, pg.owner_id = ?1 as own from pages pg
     where lower(pg.name) like ?2 or lower(pg.category) like ?2 or lower(coalesce(pg.bio, '')) like ?2
     order by lower(pg.name) like ?2 desc, followers desc limit ?3`,
    [viewerId, like, limit],
  );
  return rows.map((r) => ({ ...toPageCard(r), following: Boolean(r.following), own: Boolean(r.own) }));
}

export async function pageFollowers(pageId: string, viewerId: string): Promise<Follower[]> {
  const { rows } = await run(
    `select ${USER_COLUMNS}, f.created_at as followed_at, u.id in ${FRIENDS_OF} as friend
     from page_follows f join users u on u.id = f.user_id where f.page_id = ?2
     order by friend desc, f.created_at desc`,
    [viewerId, pageId],
  );
  return rows.map((r) => ({ ...toCard(r), friend: Boolean(r.friend), followedAt: Number(r.followed_at) }));
}

export async function pagePhotos(pageId: string, limit = 9) {
  const { rows } = await run(
    `select pm.media_id, m.width, m.height from post_media pm
     join posts p on p.id = pm.post_id join media m on m.id = pm.media_id
     where p.page_id = ? and m.duration is null order by p.created_at desc, pm.position limit ?`,
    [pageId, limit],
  );
  return rows.map((r) => ({ id: r.media_id as string, url: mediaUrl(r.media_id as string)!, width: Number(r.width), height: Number(r.height) }));
}

export async function followPage(userId: string, pageId: string) {
  const page = await pageById(pageId);
  if (!page) return false;
  const { rowsAffected } = await run("insert or ignore into page_follows (page_id, user_id, created_at) values (?, ?, ?)", [pageId, userId, Date.now()]);
  await run("delete from page_invites where page_id = ? and user_id = ?", [pageId, userId]);
  if (rowsAffected) await notify({ userId: page.ownerId, actorId: userId, type: "page_follow", pageId });
  return true;
}

export async function unfollowPage(userId: string, pageId: string) {
  const page = await pageById(pageId);
  if (!page) return;
  await run("delete from page_follows where page_id = ? and user_id = ?", [pageId, userId]);
  await unnotify({ userId: page.ownerId, actorId: userId, type: "page_follow", pageId });
}

export async function invitableFriends(userId: string, pageId: string) {
  const { rows } = await run(
    `select ${USER_COLUMNS}, exists (select 1 from page_invites i where i.page_id = ?2 and i.user_id = u.id) as invited
     from users u where u.id in ${FRIENDS_OF}
       and not exists (select 1 from page_follows f where f.page_id = ?2 and f.user_id = u.id)
     order by u.first_name, u.last_name`,
    [userId, pageId],
  );
  return rows.map((r) => ({ ...toCard(r), invited: Boolean(r.invited) }));
}

export async function inviteToPage(inviterId: string, pageId: string, userIds: string[]) {
  const { rows } = await run(`select 1 from pages pg where pg.id = ?2 and (pg.owner_id = ?1 or ${FOLLOWING})`, [inviterId, pageId]);
  if (!rows.length) return 0;
  const allowed = new Set((await invitableFriends(inviterId, pageId)).map((u) => u.id));
  let sent = 0;
  for (const userId of userIds) {
    if (!allowed.has(userId)) continue;
    const { rowsAffected } = await run("insert or ignore into page_invites (page_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", [
      pageId,
      userId,
      inviterId,
      Date.now(),
    ]);
    if (rowsAffected) {
      await notify({ userId, actorId: inviterId, type: "page_invite", pageId });
      sent++;
    }
  }
  return sent;
}

export async function pageInvites(userId: string) {
  const { rows } = await run(
    `select ${COLUMNS}, i.created_at as invited_at, ${CARD_COLUMNS.split(", ").map((c) => `u.${c} as u_${c}`).join(", ")}
     from page_invites i join pages pg on pg.id = i.page_id join users u on u.id = i.inviter_id
     where i.user_id = ? order by i.created_at desc`,
    [userId],
  );
  return rows.map((r) => ({
    ...toPageCard(r),
    at: Number(r.invited_at),
    inviter: toCard(Object.fromEntries(CARD_COLUMNS.split(", ").map((c) => [c, r[`u_${c}`]])) as unknown as Row),
  }));
}

export async function declinePageInvite(userId: string, pageId: string) {
  const { rows } = await run("delete from page_invites where page_id = ? and user_id = ? returning inviter_id", [pageId, userId]);
  for (const r of rows) await unnotify({ userId, actorId: r.inviter_id as string, type: "page_invite", pageId });
}

async function uniqueSlug(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 40) || "page";
  for (let n = 0; ; n++) {
    const slug = n ? `${base}${n + 1}` : base;
    const { rows } = await run("select 1 from pages where slug = ?", [slug]);
    if (!rows.length) return slug;
  }
}

export async function createPage(userId: string, p: { name: string; category: string; bio?: string | null }) {
  const id = randomUUID();
  const slug = await uniqueSlug(p.name);
  const now = Date.now();
  await run("insert into pages (id, slug, name, category, bio, owner_id, created_at) values (?, ?, ?, ?, ?, ?, ?)", [
    id,
    slug,
    p.name,
    p.category,
    p.bio || null,
    userId,
    now,
  ]);
  await run("insert into page_follows (page_id, user_id, created_at) values (?, ?, ?)", [id, userId, now]);
  return { id, slug };
}

export async function updatePage(pageId: string, p: Partial<PageDetails & { name: string; category: string; avatarId: string; coverId: string }>) {
  const columns = { name: p.name, category: p.category, avatar_id: p.avatarId, cover_id: p.coverId, ...Object.fromEntries(DETAILS.map((k) => [k, p[k]])) };
  const sets = Object.entries(columns).filter(([, v]) => v !== undefined);
  if (sets.length) await run(`update pages set ${sets.map(([k]) => `${k} = ?`).join(", ")} where id = ?`, [...sets.map(([, v]) => v || null), pageId]);
}

export async function checkinPlaces(q: string, limit = 8) {
  const like = `%${q.trim().toLowerCase()}%`;
  const { rows } = await run(
    `select ${COLUMNS}, pg.address from pages pg where pg.address is not null
       and (lower(pg.name) like ?1 or lower(pg.address) like ?1 or lower(pg.category) like ?1)
     order by followers desc limit ?2`,
    [like, limit],
  );
  return rows.map((r) => ({ ...toPageCard(r), address: r.address as string }));
}

export async function isPlace(id: string) {
  const { rows } = await run("select 1 from pages where id = ? and address is not null", [id]);
  return rows.length > 0;
}

export async function pageName(slug: string) {
  const { rows } = await run("select name from pages where slug = ?", [slug]);
  return (rows[0]?.name as string | undefined) ?? null;
}
