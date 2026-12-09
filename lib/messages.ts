import "server-only";
import { randomUUID } from "node:crypto";
import type { InValue, Row } from "@libsql/client";
import { parseGif, type Gif } from "@/components/feed/gif";
import { callsByIds, type CallInfo } from "./calls";
import { batch, run } from "./db";
import { areFriends } from "./friends";
import { isOnline, publish } from "./live";
import { getListingCard, type ListingCard } from "./marketplace";
import { mediaUrl } from "./media";
import type { Photo } from "./posts";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type MessageKind = "text" | "like" | "photo" | "sticker" | "gif" | "audio" | "call" | "created" | "named" | "added" | "left" | "icon";

export type StoryRef = { id: string; authorId: string; photo: string | null; text: string | null; background: string | null; active: boolean };

export type Message = {
  id: string;
  threadId: string;
  senderId: string;
  kind: MessageKind;
  text: string | null;
  photo: Photo | null;
  sticker: string | null;
  gif: Gif | null;
  audio: { url: string; duration: number } | null;
  call: CallInfo | null;
  story: StoryRef | null;
  sender: UserCard | null;
  target: UserCard | null;
  listing: ListingCard | null;
  createdAt: number;
};

export type Person = UserCard & { online: boolean; activeAt: number | null };

export type Seen = { userId: string; at: number };

export type Thread = { threadId: string | null; group: boolean; name: string | null; photo: string | null; people: Person[]; other: Person; seen: Seen[]; seenAt: number };

export type Chat = Thread & { threadId: string; last: Message; unread: boolean; archived: boolean; muted: boolean };

export type Conversation = Thread & { friends: boolean; messages: Message[]; more: boolean; readAt: number; muted: boolean; archived: boolean };

export type Folder = "requests" | "archived";

const PAGE = 30;
const REQUEST = `(not exists (select 1 from threads g where g.id = me.thread_id and g.is_group = 1)
  and not exists (select 1 from messages y where y.thread_id = me.thread_id and (y.sender_id = me.user_id or y.listing_id is not null))
  and not exists (select 1 from thread_members o join friendships f on (f.user_a = o.user_id and f.user_b = me.user_id) or (f.user_a = me.user_id and f.user_b = o.user_id)
    where o.thread_id = me.thread_id and o.user_id != me.user_id))`;
const ARCHIVED = "coalesce(me.archived_at, 0) >= m.created_at";
const MUTED = "coalesce(me.muted_until, 0) > strftime('%s', 'now') * 1000";
const CLEARED = "coalesce(me.cleared_at, 0) >= m.created_at";
const MUTE_MINUTES = [15, 60, 480, 1440, 0];
const MESSAGE = `m.id as mid, m.thread_id, m.sender_id, m.kind, m.text, m.sticker, m.gif, m.call_id, m.media_id, m.listing_id, m.created_at, md.width, md.height, md.duration,
  st.id as story_id, st.author_id as story_author, st.media_id as story_media, st.text as story_text, st.background as story_background,
  st.expires_at > strftime('%s', 'now') * 1000 as story_active,
  su.first_name as s_first, su.last_name as s_last, su.username as s_username, su.avatar_id as s_avatar, su.gender as s_gender,
  m.target_id, tu.first_name as t_first, tu.last_name as t_last, tu.username as t_username, tu.avatar_id as t_avatar, tu.gender as t_gender`;
const EXTRA = `left join media md on md.id = m.media_id left join stories st on st.id = m.story_id
  left join users su on su.id = m.sender_id left join users tu on tu.id = m.target_id`;
const FROM = `messages m ${EXTRA}`;
const USER = `${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, u.last_active_at`;

const cardOf = (r: Row, p: "s" | "t", id: unknown): UserCard | null =>
  id && r[`${p}_first`] != null
    ? {
        id: id as string,
        name: `${r[`${p}_first`]} ${r[`${p}_last`]}`,
        firstName: r[`${p}_first`] as string,
        username: r[`${p}_username`] as string,
        avatar: mediaUrl(r[`${p}_avatar`] as string | null),
        gender: r[`${p}_gender`] as string,
      }
    : null;

const toMessage = (r: Row): Message => ({
  id: r.mid as string,
  threadId: r.thread_id as string,
  senderId: r.sender_id as string,
  kind: r.kind as MessageKind,
  text: (r.text as string | null) ?? null,
  photo:
    r.kind !== "audio" && r.media_id && r.width != null
      ? { id: r.media_id as string, url: mediaUrl(r.media_id as string)!, width: Number(r.width), height: Number(r.height) }
      : null,
  sticker: (r.sticker as string | null) ?? null,
  gif: parseGif(r.gif),
  audio: r.kind === "audio" && r.media_id ? { url: mediaUrl(r.media_id as string)!, duration: Number(r.duration ?? 0) } : null,
  call: null,
  story: r.story_id
    ? {
        id: r.story_id as string,
        authorId: r.story_author as string,
        photo: mediaUrl(r.story_media as string | null),
        text: (r.story_text as string | null) ?? null,
        background: (r.story_background as string | null) ?? null,
        active: Boolean(r.story_active),
      }
    : null,
  sender: cardOf(r, "s", r.sender_id),
  target: cardOf(r, "t", r.target_id),
  listing: null,
  createdAt: Number(r.created_at),
});

const callsFor = (rows: Row[]) => callsByIds([...new Set(rows.map((r) => r.call_id as string | null).filter((id): id is string => !!id))]);

async function withListings(rows: Row[]) {
  const ids = [...new Set(rows.map((r) => r.listing_id as string | null).filter((id): id is string => !!id))];
  const [cards, calls] = await Promise.all([
    Promise.all(ids.map(getListingCard)).then((list) => new Map(list.filter((c): c is ListingCard => !!c).map((c) => [c.id, c]))),
    callsFor(rows),
  ]);
  return rows.map((r) => ({ ...toMessage(r), listing: cards.get(r.listing_id as string) ?? null, call: calls.get(r.call_id as string) ?? null }));
}

const toPerson = (r: Row): Person => ({
  ...toCard(r),
  online: isOnline(r.id as string),
  activeAt: r.last_active_at == null ? null : Number(r.last_active_at),
});

async function person(userId: string) {
  const { rows } = await run(`select ${USER} from users u where u.id = ?`, [userId]);
  return rows[0] ? toPerson(rows[0]) : null;
}

export async function memberIds(threadId: string) {
  const { rows } = await run("select user_id from thread_members where thread_id = ?", [threadId]);
  return rows.map((r) => r.user_id as string);
}

async function threadInfo(id: string) {
  const { rows } = await run("select is_group, name, photo_id from threads where id = ?", [id]);
  const r = rows[0];
  return r ? { group: Boolean(r.is_group), name: (r.name as string | null) ?? null, photo: mediaUrl(r.photo_id as string | null) } : null;
}

async function peopleIn(threadIds: string[], viewerId: string) {
  const out = new Map<string, { people: Person[]; seen: Seen[] }>();
  if (!threadIds.length) return out;
  const { rows } = await run(
    `select tm.thread_id, tm.last_read_at, ${USER} from thread_members tm join users u on u.id = tm.user_id
     where tm.thread_id in (${threadIds.map(() => "?").join(", ")}) and tm.user_id != ? order by u.first_name, u.last_name`,
    [...threadIds, viewerId],
  );
  for (const r of rows) {
    const entry = out.get(r.thread_id as string) ?? { people: [], seen: [] };
    entry.people.push(toPerson(r));
    entry.seen.push({ userId: r.id as string, at: Number(r.last_read_at) });
    out.set(r.thread_id as string, entry);
  }
  return out;
}

export async function threadWith(a: string, b: string) {
  const { rows } = await run(
    `select x.thread_id from thread_members x join thread_members y on y.thread_id = x.thread_id and y.user_id = ?2
     join threads t on t.id = x.thread_id and t.is_group = 0
     where x.user_id = ?1 and (select count(*) from thread_members z where z.thread_id = x.thread_id) = 2 limit 1`,
    [a, b],
  );
  return (rows[0]?.thread_id as string | undefined) ?? null;
}

async function createThread(a: string, b: string) {
  const id = randomUUID();
  const at = Date.now();
  await batch([
    { sql: "insert into threads (id, created_at, last_message_at) values (?, ?, ?)", args: [id, at, at] },
    { sql: "insert into thread_members (thread_id, user_id, last_read_at) values (?, ?, ?), (?, ?, 0)", args: [id, a, at, id, b] },
  ]);
  return id;
}

async function nextAt(threadId: string) {
  const { rows } = await run("select last_message_at from threads where id = ?", [threadId]);
  return Math.max(Date.now(), Number(rows[0]?.last_message_at ?? 0) + 1);
}

async function readAt(threadId: string, userId: string) {
  const { rows } = await run("select last_read_at from thread_members where thread_id = ? and user_id = ?", [threadId, userId]);
  return Number(rows[0]?.last_read_at ?? 0);
}

async function settings(threadId: string, userId: string) {
  const { rows } = await run(
    `select me.last_read_at, ${MUTED} as muted, coalesce(me.archived_at, 0) >= t.last_message_at as archived
     from thread_members me join threads t on t.id = me.thread_id where me.thread_id = ? and me.user_id = ?`,
    [threadId, userId],
  );
  const r = rows[0];
  return { readAt: Number(r?.last_read_at ?? 0), muted: Boolean(r?.muted), archived: Boolean(r?.archived) };
}

async function getMessage(id: string) {
  const { rows } = await run(`select ${MESSAGE} from ${FROM} where m.id = ?`, [id]);
  return rows[0] ? (await withListings(rows))[0] : null;
}

export async function listChats(viewerId: string, opts: { unread?: boolean; groups?: boolean; folder?: Folder; q?: string; limit?: number } = {}): Promise<Chat[]> {
  const args: InValue[] = [viewerId];
  let where = opts.folder === "requests" ? ` and ${REQUEST}` : ` and not ${REQUEST}`;
  where += opts.folder === "archived" ? ` and ${ARCHIVED}` : ` and not ${ARCHIVED}`;
  where += ` and not ${CLEARED}`;
  if (opts.unread) where += " and m.sender_id != ?1 and m.created_at > me.last_read_at";
  if (opts.groups) where += " and t.is_group = 1";
  const q = opts.q?.trim().toLowerCase();
  if (q) {
    args.push(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    const like = `?${args.length}`;
    where += ` and (lower(coalesce(t.name, '')) like ${like} escape '\\' or exists (select 1 from thread_members o join users u on u.id = o.user_id
      where o.thread_id = t.id and o.user_id != ?1 and lower(u.first_name || ' ' || u.last_name) like ${like} escape '\\'))`;
  }
  args.push(opts.limit ?? 50);
  const { rows } = await run(
    `select ${MESSAGE}, me.last_read_at as my_read, me.archived_at as my_archived, ${MUTED} as muted, t.is_group, t.name as thread_name, t.photo_id as thread_photo
     from thread_members me
     join threads t on t.id = me.thread_id
     join messages m on m.id = (select x.id from messages x where x.thread_id = t.id order by x.created_at desc, x.id desc limit 1)
     ${EXTRA}
     where me.user_id = ?1 ${where}
     order by m.created_at desc, m.id desc limit ?${args.length}`,
    args,
  );
  const [people, calls] = await Promise.all([
    peopleIn(
      rows.map((r) => r.thread_id as string),
      viewerId,
    ),
    callsFor(rows),
  ]);
  return rows.flatMap((r) => {
    const last = { ...toMessage(r), call: calls.get(r.call_id as string) ?? null };
    const p = people.get(last.threadId);
    if (!p?.people.length) return [];
    return [
      {
        threadId: last.threadId,
        group: Boolean(r.is_group),
        name: (r.thread_name as string | null) ?? null,
        photo: mediaUrl(r.thread_photo as string | null),
        people: p.people,
        other: p.people[0],
        seen: p.seen,
        seenAt: Math.max(0, ...p.seen.map((x) => x.at)),
        last,
        unread: last.senderId !== viewerId && last.createdAt > Number(r.my_read),
        archived: Number(r.my_archived ?? 0) >= last.createdAt,
        muted: Boolean(r.muted),
      },
    ];
  });
}

export async function unreadCount(userId: string) {
  const { rows } = await run(
    `select count(*) as n from thread_members me where me.user_id = ? and not ${REQUEST} and not ${MUTED}
     and exists (select 1 from messages x where x.thread_id = me.thread_id and x.sender_id != me.user_id
       and x.created_at > max(me.last_read_at, coalesce(me.cleared_at, 0)))`,
    [userId],
  );
  return Number(rows[0].n);
}

export async function olderMessages(threadId: string, before: string | null, viewerId: string) {
  const args: InValue[] = [threadId, viewerId];
  let where = "m.thread_id = ?1 and m.created_at > coalesce((select cleared_at from thread_members where thread_id = ?1 and user_id = ?2), 0)";
  const [at, id] = before?.split("_") ?? [];
  if (at && id) {
    args.push(Number(at), id);
    where += " and (m.created_at < ?3 or (m.created_at = ?3 and m.id < ?4))";
  }
  args.push(PAGE + 1);
  const { rows } = await run(`select ${MESSAGE} from ${FROM} where ${where} order by m.created_at desc, m.id desc limit ?${args.length}`, args);
  return { messages: (await withListings(rows.slice(0, PAGE))).reverse(), more: rows.length > PAGE };
}

export async function searchThread(threadId: string, viewerId: string, q: string) {
  const term = q.trim().toLowerCase().slice(0, 100);
  if (!term) return [];
  const { rows } = await run(
    `select m.id, m.created_at from messages m where m.thread_id = ?1 and m.kind = 'text'
     and m.created_at > coalesce((select cleared_at from thread_members where thread_id = ?1 and user_id = ?2), 0)
     and lower(m.text) like ?3 escape '\\' order by m.created_at desc, m.id desc limit 100`,
    [threadId, viewerId, `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`],
  );
  return rows.map((r) => ({ id: r.id as string, createdAt: Number(r.created_at) }));
}

export async function conversation(viewerId: string, id: string): Promise<Conversation | null> {
  const thread = await threadInfo(id);
  if (thread && !(await memberIds(id)).includes(viewerId)) return null;
  if (!thread && id === viewerId) return null;
  const threadId = thread ? id : await threadWith(viewerId, id);
  const [found, page, mine] = await Promise.all([
    threadId ? peopleIn([threadId], viewerId) : null,
    threadId ? olderMessages(threadId, null, viewerId) : { messages: [], more: false },
    threadId ? settings(threadId, viewerId) : null,
  ]);
  const solo = threadId ? null : await person(id);
  const people = solo ? [solo] : (found?.get(threadId!)?.people ?? []);
  const seen = found?.get(threadId!)?.seen ?? [];
  if (!people.length) return null;
  const group = !!thread?.group;
  return {
    threadId,
    group,
    name: thread?.name ?? null,
    photo: thread?.photo ?? null,
    people,
    other: people[0],
    seen,
    seenAt: Math.max(0, ...seen.map((x) => x.at)),
    friends: !group && (await areFriends(viewerId, people[0].id)),
    ...page,
    readAt: mine?.readAt ?? 0,
    muted: mine?.muted ?? false,
    archived: mine?.archived ?? false,
  };
}

export async function messageFor(viewerId: string, messageId: string) {
  const message = await getMessage(messageId);
  if (!message) return null;
  const members = await memberIds(message.threadId);
  const otherId = members.find((m) => m !== viewerId);
  const group = !!(await threadInfo(message.threadId))?.group;
  if (!members.includes(viewerId) || !(otherId || group)) return null;
  const { rows } = await run(`select ${REQUEST} as request, ${MUTED} as muted from thread_members me where me.thread_id = ? and me.user_id = ?`, [message.threadId, viewerId]);
  return { message, otherId: otherId ?? null, group, request: Boolean(rows[0]?.request), muted: Boolean(rows[0]?.muted) };
}

export async function sendMessage(m: {
  senderId: string;
  to: string;
  kind: MessageKind;
  text?: string | null;
  sticker?: string | null;
  gif?: string | null;
  mediaId?: string | null;
  storyId?: string | null;
  listingId?: string | null;
}) {
  const members = await memberIds(m.to);
  if (members.length && !members.includes(m.senderId)) return null;
  if (!members.length && (m.to === m.senderId || !(await person(m.to)))) return null;
  const threadId = members.length ? m.to : ((await threadWith(m.senderId, m.to)) ?? (await createThread(m.senderId, m.to)));
  const id = randomUUID();
  const at = await nextAt(threadId);
  const listingId = m.listingId && (await getListingCard(m.listingId)) ? m.listingId : null;
  await batch([
    {
      sql: "insert into messages (id, thread_id, sender_id, kind, text, sticker, gif, media_id, story_id, listing_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      args: [id, threadId, m.senderId, m.kind, m.text ?? null, m.sticker ?? null, m.gif ?? null, m.mediaId ?? null, m.storyId ?? null, listingId, at],
    },
    { sql: "update threads set last_message_at = ? where id = ?", args: [at, threadId] },
    { sql: "update thread_members set last_read_at = ? where thread_id = ? and user_id = ?", args: [at, threadId, m.senderId] },
  ]);
  publish(members.length ? members : [m.senderId, m.to], { type: "message", threadId, messageId: id, senderId: m.senderId });
  return getMessage(id);
}

async function addEvent(threadId: string, senderId: string, kind: MessageKind, extra: { text?: string | null; targetId?: string } = {}) {
  const id = randomUUID();
  const at = await nextAt(threadId);
  await batch([
    {
      sql: "insert into messages (id, thread_id, sender_id, kind, text, target_id, created_at) values (?, ?, ?, ?, ?, ?, ?)",
      args: [id, threadId, senderId, kind, extra.text ?? null, extra.targetId ?? null, at],
    },
    { sql: "update threads set last_message_at = ? where id = ?", args: [at, threadId] },
    { sql: "update thread_members set last_read_at = ? where thread_id = ? and user_id = ?", args: [at, threadId, senderId] },
  ]);
  return id;
}

async function announce(threadId: string, messageId: string, senderId: string, also: string[] = []) {
  publish([...new Set([...(await memberIds(threadId)), ...also])], { type: "message", threadId, messageId, senderId });
}

async function inGroup(threadId: string, userId: string) {
  return !!(await threadInfo(threadId))?.group && (await memberIds(threadId)).includes(userId);
}

export async function createGroupChat(creatorId: string, ids: string[]) {
  const others = [...new Set(ids)].filter((id) => id !== creatorId);
  if (others.length < 2) return null;
  const { rows } = await run(`select count(*) as n from users where id in (${others.map(() => "?").join(", ")})`, others);
  if (Number(rows[0].n) !== others.length) return null;
  const id = randomUUID();
  const at = Date.now();
  const everyone = [creatorId, ...others];
  await batch([
    { sql: "insert into threads (id, created_at, last_message_at, is_group) values (?, ?, ?, 1)", args: [id, at, at] },
    {
      sql: `insert into thread_members (thread_id, user_id, last_read_at) values ${everyone.map(() => "(?, ?, ?)").join(", ")}`,
      args: everyone.flatMap((u) => [id, u, u === creatorId ? at : 0]),
    },
  ]);
  await announce(id, await addEvent(id, creatorId, "created"), creatorId);
  return id;
}

export async function renameGroupChat(threadId: string, userId: string, name: string) {
  if (!(await inGroup(threadId, userId))) return false;
  const clean = name.trim().slice(0, 100) || null;
  await run("update threads set name = ? where id = ?", [clean, threadId]);
  await announce(threadId, await addEvent(threadId, userId, "named", { text: clean }), userId);
  return true;
}

export async function addToGroupChat(threadId: string, userId: string, ids: string[]) {
  if (!(await inGroup(threadId, userId))) return 0;
  let added = 0;
  for (const id of new Set(ids)) {
    const { rowsAffected } = await run("insert or ignore into thread_members (thread_id, user_id, last_read_at) select ?, id, 0 from users where id = ?", [threadId, id]);
    if (!rowsAffected) continue;
    await announce(threadId, await addEvent(threadId, userId, "added", { targetId: id }), userId);
    added++;
  }
  return added;
}

export async function leaveGroupChat(threadId: string, userId: string) {
  if (!(await inGroup(threadId, userId))) return false;
  const event = await addEvent(threadId, userId, "left");
  await run("delete from thread_members where thread_id = ? and user_id = ?", [threadId, userId]);
  await announce(threadId, event, userId, [userId]);
  return true;
}

export async function markRead(threadId: string, userId: string) {
  const at = Date.now();
  const { rowsAffected } = await run(
    `update thread_members set last_read_at = ?1 where thread_id = ?2 and user_id = ?3
     and exists (select 1 from messages x where x.thread_id = ?2 and x.sender_id != ?3 and x.created_at > thread_members.last_read_at)`,
    [at, threadId, userId],
  );
  if (rowsAffected) publish(await memberIds(threadId), { type: "seen", threadId, userId, at });
}

export async function markAllRead(userId: string) {
  const at = Date.now();
  const { rows } = await run(
    `update thread_members set last_read_at = ?1 where user_id = ?2
     and exists (select 1 from messages x where x.thread_id = thread_members.thread_id and x.sender_id != ?2 and x.created_at > thread_members.last_read_at)
     returning thread_id`,
    [at, userId],
  );
  for (const r of rows) publish(await memberIds(r.thread_id as string), { type: "seen", threadId: r.thread_id as string, userId, at });
}

async function changed(threadId: string, userId: string) {
  publish(userId, { type: "seen", threadId, userId, at: await readAt(threadId, userId) });
}

export async function archiveChat(threadId: string, userId: string, on: boolean) {
  const { rowsAffected } = await run(
    `update thread_members set archived_at = case when ?1 then (select max(?2, last_message_at) from threads where id = ?3) end where thread_id = ?3 and user_id = ?4`,
    [on ? 1 : 0, Date.now(), threadId, userId],
  );
  if (rowsAffected) await changed(threadId, userId);
  return rowsAffected > 0;
}

export async function muteChat(threadId: string, userId: string, minutes: number | null) {
  if (minutes !== null && !MUTE_MINUTES.includes(minutes)) return false;
  const until = minutes === null ? null : minutes ? Date.now() + minutes * 60_000 : Number.MAX_SAFE_INTEGER;
  const { rowsAffected } = await run("update thread_members set muted_until = ? where thread_id = ? and user_id = ?", [until, threadId, userId]);
  if (rowsAffected) await changed(threadId, userId);
  return rowsAffected > 0;
}

export async function clearChat(threadId: string, userId: string) {
  const { rowsAffected } = await run(
    `update thread_members set cleared_at = (select max(?1, last_message_at) from threads where id = ?2), archived_at = null where thread_id = ?2 and user_id = ?3`,
    [Date.now(), threadId, userId],
  );
  if (rowsAffected) await changed(threadId, userId);
  return rowsAffected > 0;
}

export async function sendTyping(threadId: string, userId: string, typing: boolean) {
  const ids = await memberIds(threadId);
  if (ids.includes(userId)) publish(ids.filter((id) => id !== userId), { type: "typing", threadId, userId, typing });
}
