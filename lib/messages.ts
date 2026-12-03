import "server-only";
import { randomUUID } from "node:crypto";
import type { InValue, Row } from "@libsql/client";
import { batch, run } from "./db";
import { areFriends } from "./friends";
import { isOnline, publish } from "./live";
import { mediaUrl } from "./media";
import type { Photo } from "./posts";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type MessageKind = "text" | "like" | "photo";

export type StoryRef = { id: string; authorId: string; photo: string | null; text: string | null; background: string | null; active: boolean };

export type Message = {
  id: string;
  threadId: string;
  senderId: string;
  kind: MessageKind;
  text: string | null;
  photo: Photo | null;
  story: StoryRef | null;
  createdAt: number;
};

export type Person = UserCard & { online: boolean; activeAt: number | null };

export type Chat = { threadId: string; other: Person; last: Message; unread: boolean; seenAt: number };

export type Conversation = {
  threadId: string | null;
  other: Person;
  friends: boolean;
  messages: Message[];
  more: boolean;
  seenAt: number;
  readAt: number;
};

const PAGE = 30;
const MESSAGE = `m.id as mid, m.thread_id, m.sender_id, m.kind, m.text, m.media_id, m.created_at, md.width, md.height,
  st.id as story_id, st.author_id as story_author, st.media_id as story_media, st.text as story_text, st.background as story_background,
  st.expires_at > strftime('%s', 'now') * 1000 as story_active`;
const EXTRA = "left join media md on md.id = m.media_id left join stories st on st.id = m.story_id";
const FROM = `messages m ${EXTRA}`;
const USER = `${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, u.last_active_at`;

const toMessage = (r: Row): Message => ({
  id: r.mid as string,
  threadId: r.thread_id as string,
  senderId: r.sender_id as string,
  kind: r.kind as MessageKind,
  text: (r.text as string | null) ?? null,
  photo: r.media_id && r.width != null ? { id: r.media_id as string, url: mediaUrl(r.media_id as string)!, width: Number(r.width), height: Number(r.height) } : null,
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
  createdAt: Number(r.created_at),
});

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

export async function threadWith(a: string, b: string) {
  const { rows } = await run(
    `select x.thread_id from thread_members x join thread_members y on y.thread_id = x.thread_id and y.user_id = ?2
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

async function readAt(threadId: string, userId: string) {
  const { rows } = await run("select last_read_at from thread_members where thread_id = ? and user_id = ?", [threadId, userId]);
  return Number(rows[0]?.last_read_at ?? 0);
}

async function getMessage(id: string) {
  const { rows } = await run(`select ${MESSAGE} from ${FROM} where m.id = ?`, [id]);
  return rows[0] ? toMessage(rows[0]) : null;
}

export async function listChats(viewerId: string, opts: { unread?: boolean; q?: string; limit?: number } = {}): Promise<Chat[]> {
  const args: InValue[] = [viewerId];
  let where = "";
  if (opts.unread) where += " and m.sender_id != ?1 and m.created_at > me.last_read_at";
  const q = opts.q?.trim().toLowerCase();
  if (q) {
    args.push(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
    where += ` and lower(u.first_name || ' ' || u.last_name) like ?${args.length} escape '\\'`;
  }
  args.push(opts.limit ?? 50);
  const { rows } = await run(
    `select ${MESSAGE}, me.last_read_at as my_read, o.last_read_at as their_read, ${USER}
     from thread_members me
     join threads t on t.id = me.thread_id
     join thread_members o on o.thread_id = t.id and o.user_id != me.user_id
     join users u on u.id = o.user_id
     join messages m on m.id = (select x.id from messages x where x.thread_id = t.id order by x.created_at desc, x.id desc limit 1)
     ${EXTRA}
     where me.user_id = ?1 ${where}
     order by t.last_message_at desc limit ?${args.length}`,
    args,
  );
  return rows.map((r) => {
    const last = toMessage(r);
    return {
      threadId: last.threadId,
      other: toPerson(r),
      last,
      unread: last.senderId !== viewerId && last.createdAt > Number(r.my_read),
      seenAt: Number(r.their_read),
    };
  });
}

export async function unreadCount(userId: string) {
  const { rows } = await run(
    `select count(*) as n from thread_members me where me.user_id = ?
     and exists (select 1 from messages x where x.thread_id = me.thread_id and x.sender_id != me.user_id and x.created_at > me.last_read_at)`,
    [userId],
  );
  return Number(rows[0].n);
}

export async function olderMessages(threadId: string, before: string | null) {
  const args: InValue[] = [threadId];
  let where = "m.thread_id = ?1";
  const [at, id] = before?.split("_") ?? [];
  if (at && id) {
    args.push(Number(at), id);
    where += " and (m.created_at < ?2 or (m.created_at = ?2 and m.id < ?3))";
  }
  args.push(PAGE + 1);
  const { rows } = await run(`select ${MESSAGE} from ${FROM} where ${where} order by m.created_at desc, m.id desc limit ?${args.length}`, args);
  return { messages: rows.slice(0, PAGE).map(toMessage).reverse(), more: rows.length > PAGE };
}

export async function conversation(viewerId: string, id: string): Promise<Conversation | null> {
  const members = await memberIds(id);
  if (members.length && !members.includes(viewerId)) return null;
  const threadId = members.length ? id : await threadWith(viewerId, id);
  const otherId = members.length ? members.find((m) => m !== viewerId) : id;
  if (!otherId || otherId === viewerId) return null;
  const other = await person(otherId);
  if (!other) return null;
  const [page, seenAt, mine, friends] = await Promise.all([
    threadId ? olderMessages(threadId, null) : { messages: [], more: false },
    threadId ? readAt(threadId, otherId) : 0,
    threadId ? readAt(threadId, viewerId) : 0,
    areFriends(viewerId, otherId),
  ]);
  return { threadId, other, friends, ...page, seenAt, readAt: mine };
}

export async function messageFor(viewerId: string, messageId: string) {
  const message = await getMessage(messageId);
  if (!message) return null;
  const members = await memberIds(message.threadId);
  const otherId = members.find((m) => m !== viewerId);
  return members.includes(viewerId) && otherId ? { message, otherId } : null;
}

export async function sendMessage(m: { senderId: string; to: string; kind: MessageKind; text?: string | null; mediaId?: string | null; storyId?: string | null }) {
  const members = await memberIds(m.to);
  if (members.length && !members.includes(m.senderId)) return null;
  if (!members.length && (m.to === m.senderId || !(await person(m.to)))) return null;
  const threadId = members.length ? m.to : ((await threadWith(m.senderId, m.to)) ?? (await createThread(m.senderId, m.to)));
  const id = randomUUID();
  const at = Date.now();
  await batch([
    {
      sql: "insert into messages (id, thread_id, sender_id, kind, text, media_id, story_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)",
      args: [id, threadId, m.senderId, m.kind, m.text ?? null, m.mediaId ?? null, m.storyId ?? null, at],
    },
    { sql: "update threads set last_message_at = ? where id = ?", args: [at, threadId] },
    { sql: "update thread_members set last_read_at = ? where thread_id = ? and user_id = ?", args: [at, threadId, m.senderId] },
  ]);
  publish(members.length ? members : [m.senderId, m.to], { type: "message", threadId, messageId: id, senderId: m.senderId });
  return getMessage(id);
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

export async function sendTyping(threadId: string, userId: string, typing: boolean) {
  const ids = await memberIds(threadId);
  if (ids.includes(userId)) publish(ids.filter((id) => id !== userId), { type: "typing", threadId, userId, typing });
}
