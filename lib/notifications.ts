import "server-only";
import { randomUUID } from "node:crypto";
import { run } from "./db";
import { publish } from "./live";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type NotificationType =
  | "friend_request"
  | "friend_accept"
  | "post_reaction"
  | "post_comment"
  | "comment_reply"
  | "comment_reaction"
  | "tag"
  | "timeline_post"
  | "share"
  | "birthday"
  | "relationship_request"
  | "relationship_accept"
  | "group_invite"
  | "group_request"
  | "group_approved"
  | "group_post"
  | "event_invite"
  | "event_going"
  | "page_follow"
  | "page_invite"
  | "live"
  | "memory";

type Target = {
  userId: string;
  actorId: string;
  type: NotificationType;
  postId?: string | null;
  commentId?: string | null;
  groupId?: string | null;
  eventId?: string | null;
  pageId?: string | null;
};

const MATCH =
  "user_id = ? and actor_id = ? and type = ? and coalesce(post_id, '') = ? and coalesce(comment_id, '') = ? and coalesce(group_id, '') = ? and coalesce(event_id, '') = ? and coalesce(page_id, '') = ?";
const matchArgs = (t: Target) => [t.userId, t.actorId, t.type, t.postId ?? "", t.commentId ?? "", t.groupId ?? "", t.eventId ?? "", t.pageId ?? ""];

export async function notify(t: Target) {
  if (t.userId === t.actorId) return;
  await run(`delete from notifications where ${MATCH}`, matchArgs(t));
  await run(
    "insert into notifications (id, user_id, actor_id, type, post_id, comment_id, group_id, event_id, page_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [randomUUID(), t.userId, t.actorId, t.type, t.postId ?? null, t.commentId ?? null, t.groupId ?? null, t.eventId ?? null, t.pageId ?? null, Date.now()],
  );
  publish(t.userId, { type: "notification" });
}

export async function unnotify(t: Target) {
  const { rowsAffected } = await run(`delete from notifications where ${MATCH}`, matchArgs(t));
  if (rowsAffected) publish(t.userId, { type: "notification" });
}

export type Notification = {
  id: string;
  type: NotificationType;
  actor: UserCard;
  postId: string | null;
  commentId: string | null;
  postText: string | null;
  postOwner: UserCard | null;
  commentText: string | null;
  reaction: string | null;
  group: { id: string; name: string; slug: string } | null;
  event: { id: string; name: string } | null;
  page: { id: string; name: string; slug: string } | null;
  at: number;
  read: boolean;
  pending: boolean;
  liveNow: boolean;
};

export async function listNotifications(userId: string, opts: { unread?: boolean; limit?: number } = {}): Promise<Notification[]> {
  const { rows } = await run(
    `select n.id as nid, n.type, n.post_id, n.comment_id, n.created_at as at, n.read_at,
       ${CARD_COLUMNS.split(", ").map((c) => `a.${c}`).join(", ")},
       p.text as post_text, p.author_id as post_author,
       o.first_name as o_first, o.last_name as o_last, o.username as o_username, o.avatar_id as o_avatar, o.gender as o_gender,
       c.text as comment_text,
       coalesce(cr.type, r.type) as reaction,
       g.id as group_id, g.name as group_name, g.slug as group_slug, e.id as event_id, e.name as event_name, pg.id as page_id, pg.name as page_name, pg.slug as page_slug,
       case when n.type = 'relationship_request'
         then exists(select 1 from users x join users me on me.id = n.user_id where x.id = n.actor_id and x.partner_id = me.id
           and not (me.partner_id is x.id and me.relationship is x.relationship))
         when n.type = 'group_request' then exists(select 1 from group_requests gr where gr.group_id = n.group_id and gr.user_id = n.actor_id)
         when n.type = 'group_invite' then exists(select 1 from group_invites gi where gi.group_id = n.group_id and gi.user_id = n.user_id)
         when n.type = 'page_invite' then exists(select 1 from page_invites pi where pi.page_id = n.page_id and pi.user_id = n.user_id)
         when n.type = 'event_invite' then not exists(select 1 from event_responses er where er.event_id = n.event_id and er.user_id = n.user_id)
         else exists(select 1 from friend_requests fr where fr.from_id = n.actor_id and fr.to_id = n.user_id) end as pending,
       n.type = 'live' and exists(select 1 from live_videos lv where lv.post_id = n.post_id and lv.status = 'live') as live_now
     from notifications n
     join users a on a.id = n.actor_id
     left join posts p on p.id = n.post_id
     left join users o on o.id = p.author_id
     left join comments c on c.id = n.comment_id
     left join comment_reactions cr on n.type = 'comment_reaction' and cr.comment_id = n.comment_id and cr.user_id = n.actor_id
     left join reactions r on n.type = 'post_reaction' and r.post_id = n.post_id and r.user_id = n.actor_id
     left join groups g on g.id = n.group_id
     left join events e on e.id = n.event_id
     left join pages pg on pg.id = n.page_id
     where n.user_id = ? and n.removed_at is null ${opts.unread ? "and n.read_at is null" : ""}
     order by n.created_at desc limit ?`,
    [userId, opts.limit ?? 30],
  );
  return rows.map((r) => ({
    id: r.nid as string,
    type: r.type as NotificationType,
    actor: toCard(r),
    postId: (r.post_id as string | null) ?? null,
    commentId: (r.comment_id as string | null) ?? null,
    postText: (r.post_text as string | null) ?? null,
    postOwner: r.post_author
      ? toCard({ id: r.post_author, first_name: r.o_first, last_name: r.o_last, username: r.o_username, avatar_id: r.o_avatar, gender: r.o_gender } as never)
      : null,
    commentText: (r.comment_text as string | null) ?? null,
    reaction: (r.reaction as string | null) ?? null,
    group: r.group_id ? { id: r.group_id as string, name: r.group_name as string, slug: r.group_slug as string } : null,
    event: r.event_id ? { id: r.event_id as string, name: r.event_name as string } : null,
    page: r.page_id ? { id: r.page_id as string, name: r.page_name as string, slug: r.page_slug as string } : null,
    at: Number(r.at),
    read: r.read_at != null,
    pending: Boolean(r.pending),
    liveNow: Boolean(r.live_now),
  }));
}

export async function unseenCount(userId: string) {
  const { rows } = await run("select count(*) as n from notifications where user_id = ? and seen_at is null", [userId]);
  return Number(rows[0].n);
}

export async function markSeen(userId: string) {
  await run("update notifications set seen_at = ? where user_id = ? and seen_at is null", [Date.now(), userId]);
}

export async function markRead(userId: string, id: string) {
  await run("update notifications set read_at = coalesce(read_at, ?), seen_at = coalesce(seen_at, ?) where id = ? and user_id = ?", [
    Date.now(),
    Date.now(),
    id,
    userId,
  ]);
}

export async function markAllRead(userId: string) {
  await run("update notifications set read_at = coalesce(read_at, ?), seen_at = coalesce(seen_at, ?) where user_id = ?", [
    Date.now(),
    Date.now(),
    userId,
  ]);
}

export const START_OF_TODAY = "strftime('%s', 'now', 'localtime', 'start of day', 'utc') * 1000";

export async function ensureBirthdayNotifications(userId: string) {
  await run(
    `insert into notifications (id, user_id, actor_id, type, created_at)
     select lower(hex(randomblob(16))), ?1, f.id, 'birthday', ${START_OF_TODAY}
     from users f
     where f.id in (select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)
       and substr(f.birthday, 6) = strftime('%m-%d', 'now', 'localtime')
       and not exists (select 1 from notifications n where n.user_id = ?1 and n.actor_id = f.id and n.type = 'birthday' and n.created_at >= ${START_OF_TODAY})`,
    [userId],
  );
}

export async function markUnread(userId: string, id: string) {
  await run("update notifications set read_at = null where id = ? and user_id = ?", [id, userId]);
}

const DAILY = "('birthday', 'memory')";

export async function removeNotification(userId: string, id: string) {
  const now = Date.now();
  await run(`update notifications set removed_at = ?, seen_at = coalesce(seen_at, ?), read_at = coalesce(read_at, ?) where id = ? and user_id = ? and type in ${DAILY}`, [now, now, now, id, userId]);
  await run(`delete from notifications where id = ? and user_id = ? and type not in ${DAILY}`, [id, userId]);
}
