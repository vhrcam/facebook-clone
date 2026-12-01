import "server-only";
import { placeholders, run } from "./db";
import { publish } from "./live";
import { notify, unnotify } from "./notifications";
import { CARD_COLUMNS, getUsers, toCard, type UserCard } from "./users";

export type Relationship = "self" | "friends" | "sent" | "received" | "none";
export type Mutual = { count: number; users: UserCard[] };

const pair = (a: string, b: string) => (a < b ? [a, b] : [b, a]);

export async function friendIds(userId: string) {
  const { rows } = await run(
    "select user_b as id from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1",
    [userId],
  );
  return rows.map((r) => r.id as string);
}

export async function friendCount(userId: string) {
  const { rows } = await run("select count(*) as n from friendships where user_a = ?1 or user_b = ?1", [userId]);
  return Number(rows[0].n);
}

export async function areFriends(a: string, b: string) {
  const { rows } = await run("select 1 from friendships where user_a = ? and user_b = ?", pair(a, b));
  return rows.length > 0;
}

export async function relationship(viewerId: string, otherId: string): Promise<Relationship> {
  if (viewerId === otherId) return "self";
  if (await areFriends(viewerId, otherId)) return "friends";
  const { rows } = await run(
    "select from_id from friend_requests where (from_id = ?1 and to_id = ?2) or (from_id = ?2 and to_id = ?1)",
    [viewerId, otherId],
  );
  if (!rows.length) return "none";
  return rows[0].from_id === viewerId ? "sent" : "received";
}

async function adjacency(ids: string[]) {
  const map = new Map<string, Set<string>>(ids.map((id) => [id, new Set()]));
  if (!ids.length) return map;
  const ph = placeholders(ids.length);
  const { rows } = await run(`select user_a, user_b from friendships where user_a in (${ph}) or user_b in (${ph})`, [...ids, ...ids]);
  for (const r of rows) {
    map.get(r.user_a as string)?.add(r.user_b as string);
    map.get(r.user_b as string)?.add(r.user_a as string);
  }
  return map;
}

export async function mutualMany(viewerId: string, ids: string[], sample = 2) {
  const mine = new Set(await friendIds(viewerId));
  const adj = await adjacency(ids);
  const shared = new Map<string, string[]>();
  for (const id of ids) shared.set(id, [...(adj.get(id) ?? [])].filter((f) => mine.has(f)));
  const cards = await getUsers([...shared.values()].flatMap((list) => list.slice(0, sample)));
  const out = new Map<string, Mutual>();
  for (const [id, list] of shared) {
    out.set(id, { count: list.length, users: list.slice(0, sample).map((f) => cards.get(f)!).filter(Boolean) });
  }
  return out;
}

export async function mutualFriends(viewerId: string, otherId: string, sample = 2) {
  return (await mutualMany(viewerId, [otherId], sample)).get(otherId)!;
}

export async function friendsOf(userId: string, limit = 500) {
  const { rows } = await run(
    `select ${CARD_COLUMNS} from users where id in (
       select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)
     order by first_name, last_name limit ?2`,
    [userId, limit],
  );
  return rows.map(toCard);
}

export async function incomingRequests(userId: string, limit = 100) {
  const { rows } = await run(
    `select ${CARD_COLUMNS}, r.created_at as requested_at from friend_requests r join users u on u.id = r.from_id
     where r.to_id = ? order by r.created_at desc limit ?`,
    [userId, limit],
  );
  const mutual = await mutualMany(userId, rows.map((r) => r.id as string));
  return rows.map((r) => ({ user: toCard(r), at: Number(r.requested_at), mutual: mutual.get(r.id as string)! }));
}

export async function requestCount(userId: string) {
  const { rows } = await run("select count(*) as n from friend_requests where to_id = ?", [userId]);
  return Number(rows[0].n);
}

export async function suggestions(userId: string, limit = 20) {
  const mine = new Set(await friendIds(userId));
  const { rows: blocked } = await run(
    `select to_id as id from friend_requests where from_id = ?1 union select from_id from friend_requests where to_id = ?1
     union select other_id from dismissed_suggestions where user_id = ?1`,
    [userId],
  );
  const skip = new Set([userId, ...mine, ...blocked.map((r) => r.id as string)]);
  const { rows } = await run("select id from users");
  const candidates = rows.map((r) => r.id as string).filter((id) => !skip.has(id));
  const mutual = await mutualMany(userId, candidates);
  const ranked = candidates.sort((a, b) => mutual.get(b)!.count - mutual.get(a)!.count).slice(0, limit);
  const cards = await getUsers(ranked);
  return ranked.map((id) => ({ user: cards.get(id)!, mutual: mutual.get(id)! }));
}

export async function sendRequest(fromId: string, toId: string) {
  if (fromId === toId || (await relationship(fromId, toId)) !== "none") return;
  await run("insert into friend_requests (from_id, to_id, created_at) values (?, ?, ?)", [fromId, toId, Date.now()]);
  await notify({ userId: toId, actorId: fromId, type: "friend_request" });
  publish(toId, { type: "friends" });
}

export async function cancelRequest(fromId: string, toId: string) {
  await run("delete from friend_requests where from_id = ? and to_id = ?", [fromId, toId]);
  await unnotify({ userId: toId, actorId: fromId, type: "friend_request" });
  publish(toId, { type: "friends" });
}

export async function acceptRequest(userId: string, fromId: string) {
  const { rowsAffected } = await run("delete from friend_requests where from_id = ? and to_id = ?", [fromId, userId]);
  if (!rowsAffected) return;
  await run("insert or ignore into friendships (user_a, user_b, created_at) values (?, ?, ?)", [...pair(userId, fromId), Date.now()]);
  await run("update notifications set read_at = coalesce(read_at, ?) where user_id = ? and actor_id = ? and type = 'friend_request'", [
    Date.now(),
    userId,
    fromId,
  ]);
  await notify({ userId: fromId, actorId: userId, type: "friend_accept" });
  publish([fromId, userId], { type: "friends" });
}

export async function deleteRequest(userId: string, fromId: string) {
  await run("delete from friend_requests where from_id = ? and to_id = ?", [fromId, userId]);
  await unnotify({ userId, actorId: fromId, type: "friend_request" });
  publish(userId, { type: "friends" });
}

export async function unfriend(a: string, b: string) {
  await run("delete from friendships where user_a = ? and user_b = ?", pair(a, b));
  publish(b, { type: "friends" });
}

export async function dismissSuggestion(userId: string, otherId: string) {
  await run("insert or ignore into dismissed_suggestions (user_id, other_id, created_at) values (?, ?, ?)", [userId, otherId, Date.now()]);
}

export async function birthdaysToday(userId: string) {
  const ids = await friendIds(userId);
  if (!ids.length) return [];
  const { rows } = await run(
    `select ${CARD_COLUMNS} from users where id in (${placeholders(ids.length)}) and substr(birthday, 6) = strftime('%m-%d', 'now', 'localtime') order by first_name`,
    ids,
  );
  return rows.map(toCard);
}

export async function friendsSince(a: string, b: string) {
  const { rows } = await run("select created_at from friendships where user_a = ? and user_b = ?", pair(a, b));
  return rows[0] ? Number(rows[0].created_at) : null;
}

export async function friendBirthdays(userId: string) {
  const ids = await friendIds(userId);
  if (!ids.length) return [];
  const { rows } = await run(`select ${CARD_COLUMNS}, birthday from users where id in (${placeholders(ids.length)})`, ids);
  return rows.map((r) => ({ user: toCard(r), birthday: r.birthday as string }));
}
