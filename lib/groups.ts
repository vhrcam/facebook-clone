import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { placeholders, run } from "./db";
import { friendIds } from "./friends";
import { mediaUrl } from "./media";
import { notify, unnotify } from "./notifications";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type Privacy = "public" | "private";
export type Membership = "admin" | "member" | "requested" | "invited" | "none";
export type GroupCard = { id: string; slug: string; name: string; privacy: Privacy; cover: string | null; members: number };
export type Group = GroupCard & {
  description: string | null;
  createdAt: number;
  membership: Membership;
  canSee: boolean;
  postsThisWeek: number;
};
export type JoinedGroup = GroupCard & { role: string; joinedAt: number; visitedAt: number | null; lastPostAt: number | null };
export type SuggestedGroup = GroupCard & { postsThisWeek: number; friends: UserCard[]; friendCount: number };
export type Member = UserCard & { role: string; joinedAt: number; recent: boolean; friend: boolean; rel: "self" | "friends" | "sent" | "received" | "none" };

const RESERVED = new Set(["feed", "discover", "joins", "create", "notifications", "search"]);

const COLUMNS = `g.id, g.slug, g.name, g.privacy, g.cover_id, g.description, g.created_at,
  (select count(*) from group_members m where m.group_id = g.id) as members`;
const WEEK_POSTS = `(select count(*) from posts p where p.group_id = g.id and p.created_at > strftime('%s', 'now') * 1000 - 604800000) as week_posts`;
const FRIENDS_OF = "(select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)";

const toGroupCard = (r: Row): GroupCard => ({
  id: r.id as string,
  slug: r.slug as string,
  name: r.name as string,
  privacy: r.privacy as Privacy,
  cover: mediaUrl(r.cover_id as string | null),
  members: Number(r.members),
});

export const MEMBERSHIP = `coalesce(
  (select role from group_members x where x.group_id = g.id and x.user_id = ?1),
  (select 'requested' from group_requests x where x.group_id = g.id and x.user_id = ?1),
  (select 'invited' from group_invites x where x.group_id = g.id and x.user_id = ?1),
  'none')`;

export async function getGroup(slug: string, viewerId: string): Promise<Group | null> {
  const { rows } = await run(`select ${COLUMNS}, ${MEMBERSHIP} as membership, ${WEEK_POSTS} from groups g where g.slug = ?2`, [viewerId, slug]);
  const r = rows[0];
  if (!r) return null;
  const membership = r.membership as Membership;
  return {
    ...toGroupCard(r),
    description: (r.description as string | null) ?? null,
    createdAt: Number(r.created_at),
    membership,
    canSee: r.privacy === "public" || membership === "admin" || membership === "member",
    postsThisWeek: Number(r.week_posts),
  };
}

export async function groupById(id: string) {
  const { rows } = await run(`select ${COLUMNS} from groups g where g.id = ?`, [id]);
  return rows[0] ? toGroupCard(rows[0]) : null;
}

export async function isMember(groupId: string, userId: string) {
  const { rows } = await run("select 1 from group_members where group_id = ? and user_id = ?", [groupId, userId]);
  return rows.length > 0;
}

export async function isAdmin(groupId: string, userId: string) {
  const { rows } = await run("select 1 from group_members where group_id = ? and user_id = ? and role = 'admin'", [groupId, userId]);
  return rows.length > 0;
}

export async function groupIdsOf(userId: string) {
  const { rows } = await run("select group_id from group_members where user_id = ?", [userId]);
  return rows.map((r) => r.group_id as string);
}

export async function joinedGroups(userId: string): Promise<JoinedGroup[]> {
  const { rows } = await run(
    `select ${COLUMNS}, m.role, m.joined_at, m.visited_at, (select max(p.created_at) from posts p where p.group_id = g.id) as last_post
     from group_members m join groups g on g.id = m.group_id
     where m.user_id = ? order by coalesce(last_post, m.joined_at) desc`,
    [userId],
  );
  return rows.map((r) => ({
    ...toGroupCard(r),
    role: r.role as string,
    joinedAt: Number(r.joined_at),
    visitedAt: r.visited_at == null ? null : Number(r.visited_at),
    lastPostAt: r.last_post == null ? null : Number(r.last_post),
  }));
}

async function friendMembers(viewerId: string, groupIds: string[], sample = 3) {
  const map = new Map<string, { users: UserCard[]; count: number }>();
  if (!groupIds.length) return map;
  const { rows } = await run(
    `select m.group_id, ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}
     from group_members m join users u on u.id = m.user_id
     where m.group_id in (${placeholders(groupIds.length)}) and m.user_id in ${FRIENDS_OF.replaceAll("?1", "?")}
     order by m.joined_at`,
    [...groupIds, viewerId, viewerId],
  );
  for (const r of rows) {
    const entry = map.get(r.group_id as string) ?? { users: [], count: 0 };
    entry.count++;
    if (entry.users.length < sample) entry.users.push(toCard(r));
    map.set(r.group_id as string, entry);
  }
  return map;
}

export async function suggestedGroups(viewerId: string, limit = 24): Promise<SuggestedGroup[]> {
  const { rows } = await run(
    `select ${COLUMNS}, ${WEEK_POSTS},
       (select count(*) from group_members m where m.group_id = g.id and m.user_id in ${FRIENDS_OF}) as friend_count
     from groups g
     where not exists (select 1 from group_members m where m.group_id = g.id and m.user_id = ?1)
     order by friend_count desc, members desc, g.created_at desc limit ?2`,
    [viewerId, limit],
  );
  const friends = await friendMembers(viewerId, rows.map((r) => r.id as string));
  return rows.map((r) => ({
    ...toGroupCard(r),
    postsThisWeek: Number(r.week_posts),
    friends: friends.get(r.id as string)?.users ?? [],
    friendCount: friends.get(r.id as string)?.count ?? 0,
  }));
}

export async function searchGroups(q: string, viewerId: string, limit = 20) {
  const like = `%${q.trim().toLowerCase()}%`;
  const { rows } = await run(
    `select ${COLUMNS}, ${MEMBERSHIP} as membership from groups g
     where lower(g.name) like ?2 or lower(coalesce(g.description, '')) like ?2
     order by lower(g.name) like ?2 desc, members desc limit ?3`,
    [viewerId, like, limit],
  );
  return rows.map((r) => ({ ...toGroupCard(r), membership: r.membership as Membership }));
}

export async function memberPreview(groupId: string, viewerId: string, limit = 10): Promise<UserCard[]> {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}
     from group_members m join users u on u.id = m.user_id
     where m.group_id = ?2
     order by u.id in ${FRIENDS_OF} desc, m.role = 'admin' desc, m.joined_at desc limit ?3`,
    [viewerId, groupId, limit],
  );
  return rows.map(toCard);
}

export async function groupMembers(groupId: string, viewerId: string): Promise<Member[]> {
  const friends = new Set(await friendIds(viewerId));
  const requests = (await run("select from_id, to_id from friend_requests where from_id = ?1 or to_id = ?1", [viewerId])).rows;
  const sent = new Set(requests.filter((r) => r.from_id === viewerId).map((r) => r.to_id as string));
  const received = new Set(requests.filter((r) => r.to_id === viewerId).map((r) => r.from_id as string));
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, m.role, m.joined_at,
       m.joined_at > strftime('%s', 'now') * 1000 - 2592000000 as recent
     from group_members m join users u on u.id = m.user_id where m.group_id = ? order by m.joined_at desc`,
    [groupId],
  );
  return rows.map((r) => {
    const id = r.id as string;
    const rel = id === viewerId ? "self" : friends.has(id) ? "friends" : sent.has(id) ? "sent" : received.has(id) ? "received" : "none";
    return { ...toCard(r), role: r.role as string, joinedAt: Number(r.joined_at), recent: Boolean(r.recent), friend: friends.has(id), rel };
  });
}

export async function joinRequests(groupId: string) {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, r.created_at
     from group_requests r join users u on u.id = r.user_id where r.group_id = ? order by r.created_at desc`,
    [groupId],
  );
  return rows.map((r) => ({ user: toCard(r), at: Number(r.created_at) }));
}

export async function groupMedia(groupId: string, limit = 9) {
  const { rows } = await run(
    `select pm.media_id, m.width, m.height from post_media pm
     join posts p on p.id = pm.post_id join media m on m.id = pm.media_id
     where p.group_id = ? order by p.created_at desc, pm.position limit ?`,
    [groupId, limit],
  );
  return rows.map((r) => ({ id: r.media_id as string, url: mediaUrl(r.media_id as string)!, width: Number(r.width), height: Number(r.height) }));
}

export async function markVisited(groupId: string, userId: string) {
  await run("update group_members set visited_at = ? where group_id = ? and user_id = ?", [Date.now(), groupId, userId]);
}

async function adminIds(groupId: string) {
  const { rows } = await run("select user_id from group_members where group_id = ? and role = 'admin'", [groupId]);
  return rows.map((r) => r.user_id as string);
}

async function uniqueSlug(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 40) || "group";
  for (let n = 0; ; n++) {
    const slug = n ? `${base}${n + 1}` : base;
    if (RESERVED.has(slug)) continue;
    const { rows } = await run("select 1 from groups where slug = ?", [slug]);
    if (!rows.length) return slug;
  }
}

export async function createGroup(userId: string, g: { name: string; privacy: Privacy; description?: string | null; coverId?: string | null }) {
  const id = randomUUID();
  const slug = await uniqueSlug(g.name);
  const now = Date.now();
  await run("insert into groups (id, slug, name, privacy, description, cover_id, created_by, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)", [
    id,
    slug,
    g.name,
    g.privacy,
    g.description ?? null,
    g.coverId ?? null,
    userId,
    now,
  ]);
  await run("insert into group_members (group_id, user_id, role, joined_at, visited_at) values (?, ?, 'admin', ?, ?)", [id, userId, now, now]);
  return { id, slug };
}

export async function updateGroup(groupId: string, g: { name?: string; description?: string | null; privacy?: Privacy; coverId?: string | null }) {
  const sets: string[] = [];
  const args: (string | null)[] = [];
  for (const [col, value] of [["name", g.name], ["description", g.description], ["privacy", g.privacy], ["cover_id", g.coverId]] as const) {
    if (value === undefined) continue;
    sets.push(`${col} = ?`);
    args.push(value);
  }
  if (sets.length) await run(`update groups set ${sets.join(", ")} where id = ?`, [...args, groupId]);
}

async function addMember(groupId: string, userId: string) {
  await run("insert or ignore into group_members (group_id, user_id, role, joined_at, visited_at) values (?, ?, 'member', ?, ?)", [
    groupId,
    userId,
    Date.now(),
    Date.now(),
  ]);
  await clearRequest(groupId, userId);
  await run("delete from group_invites where group_id = ? and user_id = ?", [groupId, userId]);
}

async function clearRequest(groupId: string, userId: string, withdrawn = false) {
  const { rowsAffected } = await run("delete from group_requests where group_id = ? and user_id = ?", [groupId, userId]);
  if (rowsAffected && withdrawn) for (const admin of await adminIds(groupId)) await unnotify({ userId: admin, actorId: userId, type: "group_request", groupId });
}

export async function joinGroup(userId: string, groupId: string): Promise<Membership> {
  const { rows } = await run(`select g.privacy, ${MEMBERSHIP} as membership from groups g where g.id = ?2`, [userId, groupId]);
  const r = rows[0];
  if (!r) return "none";
  const current = r.membership as Membership;
  if (current === "admin" || current === "member" || current === "requested") return current;
  if (r.privacy === "public" || current === "invited") {
    await addMember(groupId, userId);
    return "member";
  }
  await run("insert or ignore into group_requests (group_id, user_id, created_at) values (?, ?, ?)", [groupId, userId, Date.now()]);
  for (const admin of await adminIds(groupId)) await notify({ userId: admin, actorId: userId, type: "group_request", groupId });
  return "requested";
}

export async function cancelJoinRequest(userId: string, groupId: string) {
  await clearRequest(groupId, userId, true);
}

export async function leaveGroup(userId: string, groupId: string) {
  await run("delete from group_members where group_id = ? and user_id = ?", [groupId, userId]);
  const { rows } = await run("select count(*) as n from group_members where group_id = ? and role = 'admin'", [groupId]);
  if (!Number(rows[0].n)) {
    await run(
      `update group_members set role = 'admin' where group_id = ?1 and user_id = (select user_id from group_members where group_id = ?1 order by joined_at limit 1)`,
      [groupId],
    );
  }
}

export async function answerJoinRequest(adminId: string, groupId: string, userId: string, approve: boolean) {
  if (!(await isAdmin(groupId, adminId))) return false;
  const { rows } = await run("select 1 from group_requests where group_id = ? and user_id = ?", [groupId, userId]);
  if (!rows.length) return false;
  if (approve) {
    await addMember(groupId, userId);
    await notify({ userId, actorId: adminId, type: "group_approved", groupId });
  } else await clearRequest(groupId, userId);
  return true;
}

export async function inviteToGroup(inviterId: string, groupId: string, userIds: string[]) {
  if (!(await isMember(groupId, inviterId))) return 0;
  const friends = new Set(await friendIds(inviterId));
  let sent = 0;
  for (const userId of userIds) {
    if (!friends.has(userId) || (await isMember(groupId, userId))) continue;
    const { rowsAffected } = await run("insert or ignore into group_invites (group_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", [
      groupId,
      userId,
      inviterId,
      Date.now(),
    ]);
    if (rowsAffected) {
      await notify({ userId, actorId: inviterId, type: "group_invite", groupId });
      sent++;
    }
  }
  return sent;
}

export async function declineInvite(userId: string, groupId: string) {
  const { rows } = await run("delete from group_invites where group_id = ? and user_id = ? returning inviter_id", [groupId, userId]);
  for (const r of rows) await unnotify({ userId, actorId: r.inviter_id as string, type: "group_invite", groupId });
}

export async function invitableFriends(userId: string, groupId: string) {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")},
       exists(select 1 from group_invites i where i.group_id = ?2 and i.user_id = u.id) as invited
     from users u where u.id in ${FRIENDS_OF}
       and not exists (select 1 from group_members m where m.group_id = ?2 and m.user_id = u.id)
     order by u.first_name, u.last_name`,
    [userId, groupId],
  );
  return rows.map((r) => ({ ...toCard(r), invited: Boolean(r.invited) }));
}

export async function groupName(slug: string) {
  const { rows } = await run("select name from groups where slug = ?", [slug]);
  return (rows[0]?.name as string | undefined) ?? null;
}

export async function requestCount(groupId: string) {
  const { rows } = await run("select count(*) as n from group_requests where group_id = ?", [groupId]);
  return Number(rows[0].n);
}

export async function inviterOf(groupId: string, userId: string) {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")} from group_invites i join users u on u.id = i.inviter_id
     where i.group_id = ? and i.user_id = ? order by i.created_at desc limit 1`,
    [groupId, userId],
  );
  return rows[0] ? toCard(rows[0]) : null;
}

export async function groupStats(groupId: string) {
  const { rows } = await run(
    `select
       (select count(*) from posts where group_id = ?1 and created_at >= strftime('%s', 'now', 'localtime', 'start of day', 'utc') * 1000) as today,
       (select count(*) from posts where group_id = ?1 and created_at >= strftime('%s', 'now') * 1000 - 2592000000) as month,
       (select count(*) from group_members where group_id = ?1 and joined_at >= strftime('%s', 'now') * 1000 - 604800000) as new_members`,
    [groupId],
  );
  return { today: Number(rows[0].today), month: Number(rows[0].month), newMembers: Number(rows[0].new_members) };
}

export async function profileGroups(userId: string, viewerId: string) {
  const { rows } = await run(
    `select ${COLUMNS}, ${MEMBERSHIP} as membership from group_members pm join groups g on g.id = pm.group_id
     where pm.user_id = ?2 and (g.privacy = 'public' or exists(select 1 from group_members v where v.group_id = g.id and v.user_id = ?1))
     order by members desc`,
    [viewerId, userId],
  );
  return rows.map((r) => ({ ...toGroupCard(r), membership: r.membership as Membership }));
}
