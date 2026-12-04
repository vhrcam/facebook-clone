import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { run } from "./db";
import { friendIds } from "./friends";
import { mediaUrl } from "./media";
import { notify, unnotify } from "./notifications";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type EventPrivacy = "public" | "friends" | "private";
export type Rsvp = "going" | "interested" | null;

export type EventCard = {
  id: string;
  name: string;
  location: string | null;
  online: boolean;
  startsAt: number;
  endsAt: number | null;
  privacy: EventPrivacy;
  cover: string | null;
  going: number;
  interested: number;
  rsvp: Rsvp;
  hostId: string;
};

export type FullEvent = EventCard & { description: string | null; host: UserCard; invitedBy: UserCard | null; createdAt: number; past: boolean };

const NOW = "strftime('%s', 'now') * 1000";

const CARD = `e.id, e.name, e.location, e.online, e.starts_at, e.ends_at, e.privacy, e.cover_id, e.host_id,
  (select count(*) from event_responses r where r.event_id = e.id and r.status = 'going') as going,
  (select count(*) from event_responses r where r.event_id = e.id and r.status = 'interested') as interested,
  (select status from event_responses r where r.event_id = e.id and r.user_id = ?1) as rsvp`;

const FRIENDS_OF = "(select user_b from friendships where user_a = ?1 union select user_a from friendships where user_b = ?1)";

export const CAN_SEE = `(e.host_id = ?1 or e.privacy = 'public'
  or (e.privacy = 'friends' and e.host_id in ${FRIENDS_OF})
  or exists(select 1 from event_invites i where i.event_id = e.id and i.user_id = ?1)
  or exists(select 1 from event_responses r where r.event_id = e.id and r.user_id = ?1))`;

const toEventCard = (r: Row): EventCard => ({
  id: r.id as string,
  name: r.name as string,
  location: (r.location as string | null) ?? null,
  online: Boolean(r.online),
  startsAt: Number(r.starts_at),
  endsAt: r.ends_at == null ? null : Number(r.ends_at),
  privacy: r.privacy as EventPrivacy,
  cover: mediaUrl(r.cover_id as string | null),
  going: Number(r.going),
  interested: Number(r.interested),
  rsvp: (r.rsvp as Rsvp) ?? null,
  hostId: r.host_id as string,
});

export async function getEvent(id: string, viewerId: string): Promise<FullEvent | null> {
  const { rows } = await run(
    `select ${CARD}, e.description, e.created_at, coalesce(e.ends_at, e.starts_at) <= ${NOW} as past,
       ${CARD_COLUMNS.split(", ").map((c) => `u.${c} as h_${c}`).join(", ")}
     from events e join users u on u.id = e.host_id where e.id = ?2 and ${CAN_SEE}`,
    [viewerId, id],
  );
  const r = rows[0];
  if (!r) return null;
  const host = toCard(Object.fromEntries(CARD_COLUMNS.split(", ").map((c) => [c, r[`h_${c}`]])) as unknown as Row);
  const inviter = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")} from event_invites i join users u on u.id = i.inviter_id
     where i.event_id = ? and i.user_id = ? limit 1`,
    [id, viewerId],
  );
  return {
    ...toEventCard(r),
    description: (r.description as string | null) ?? null,
    createdAt: Number(r.created_at),
    past: Boolean(r.past),
    host,
    invitedBy: inviter.rows[0] ? toCard(inviter.rows[0]) : null,
  };
}

export async function eventName(id: string) {
  const { rows } = await run("select name from events where id = ?", [id]);
  return (rows[0]?.name as string | undefined) ?? null;
}

export async function discoverEvents(viewerId: string, limit = 24) {
  const { rows } = await run(
    `select ${CARD}, (select count(*) from event_responses r where r.event_id = e.id and r.user_id in ${FRIENDS_OF}) as friends_in
     from events e where coalesce(e.ends_at, e.starts_at) > ${NOW} and ${CAN_SEE}
       and not exists (select 1 from event_responses r where r.event_id = e.id and r.user_id = ?1) and e.host_id != ?1
     order by friends_in desc, e.starts_at limit ?2`,
    [viewerId, limit],
  );
  return rows.map((r) => ({ ...toEventCard(r), friendsIn: Number(r.friends_in) }));
}

export async function yourEvents(viewerId: string) {
  const { rows } = await run(
    `select ${CARD},
       coalesce(e.ends_at, e.starts_at) <= ${NOW} as past,
       exists(select 1 from event_invites i where i.event_id = e.id and i.user_id = ?1) as invited
     from events e
     where e.host_id = ?1
        or exists(select 1 from event_responses r where r.event_id = e.id and r.user_id = ?1)
        or exists(select 1 from event_invites i where i.event_id = e.id and i.user_id = ?1)
     order by e.starts_at`,
    [viewerId],
  );
  const all = rows.map((r) => ({ ...toEventCard(r), past: Boolean(r.past), invited: Boolean(r.invited) }));
  const upcoming = all.filter((e) => !e.past);
  return {
    going: upcoming.filter((e) => e.rsvp === "going"),
    interested: upcoming.filter((e) => e.rsvp === "interested"),
    invitations: upcoming.filter((e) => e.invited && !e.rsvp && e.hostId !== viewerId),
    hosting: upcoming.filter((e) => e.hostId === viewerId),
    past: all.filter((e) => e.past).reverse(),
  };
}

export async function guests(eventId: string, viewerId: string) {
  const friends = new Set(await friendIds(viewerId));
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")}, r.status
     from event_responses r join users u on u.id = r.user_id where r.event_id = ? order by r.responded_at desc`,
    [eventId],
  );
  const people = rows.map((r) => ({ ...toCard(r), status: r.status as string, friend: friends.has(r.id as string) }));
  const sort = (list: typeof people) => [...list].sort((a, b) => Number(b.friend) - Number(a.friend));
  return { going: sort(people.filter((p) => p.status === "going")), interested: sort(people.filter((p) => p.status === "interested")) };
}

export async function hostedCount(hostId: string) {
  const { rows } = await run(`select count(*) as n from events where host_id = ? and coalesce(ends_at, starts_at) <= ${NOW}`, [hostId]);
  return Number(rows[0].n);
}

export async function respond(userId: string, eventId: string, status: Rsvp) {
  const { rows } = await run(`select e.host_id from events e where e.id = ?2 and ${CAN_SEE}`, [userId, eventId]);
  const hostId = rows[0]?.host_id as string | undefined;
  if (!hostId) return null;
  if (status) {
    await run(
      `insert into event_responses (event_id, user_id, status, responded_at) values (?, ?, ?, ?)
       on conflict (event_id, user_id) do update set status = excluded.status, responded_at = excluded.responded_at`,
      [eventId, userId, status, Date.now()],
    );
  } else await run("delete from event_responses where event_id = ? and user_id = ?", [eventId, userId]);
  const note = { userId: hostId, actorId: userId, type: "event_going" as const, eventId };
  await (status === "going" ? notify(note) : unnotify(note));
  return status;
}

export async function inviteToEvent(inviterId: string, eventId: string, userIds: string[]) {
  const { rows } = await run(`select e.id from events e where e.id = ?2 and ${CAN_SEE}`, [inviterId, eventId]);
  if (!rows.length) return 0;
  const friends = new Set(await friendIds(inviterId));
  let sent = 0;
  for (const userId of userIds) {
    if (!friends.has(userId)) continue;
    const { rowsAffected } = await run("insert or ignore into event_invites (event_id, user_id, inviter_id, created_at) values (?, ?, ?, ?)", [
      eventId,
      userId,
      inviterId,
      Date.now(),
    ]);
    if (rowsAffected) {
      await notify({ userId, actorId: inviterId, type: "event_invite", eventId });
      sent++;
    }
  }
  return sent;
}

export async function invitableToEvent(userId: string, eventId: string) {
  const { rows } = await run(
    `select ${CARD_COLUMNS.split(", ").map((c) => `u.${c}`).join(", ")},
       exists(select 1 from event_invites i where i.event_id = ?2 and i.user_id = u.id) as invited,
       exists(select 1 from event_responses r where r.event_id = ?2 and r.user_id = u.id) as responded
     from users u where u.id in ${FRIENDS_OF} order by u.first_name, u.last_name`,
    [userId, eventId],
  );
  return rows.filter((r) => !r.responded).map((r) => ({ ...toCard(r), invited: Boolean(r.invited) }));
}

export type NewEvent = { name: string; description: string | null; location: string | null; online: boolean; startsAt: number; endsAt: number | null; privacy: EventPrivacy; coverId: string | null };

export async function createEvent(hostId: string, e: NewEvent) {
  const id = randomUUID();
  await run(
    "insert into events (id, host_id, name, description, location, online, starts_at, ends_at, privacy, cover_id, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, hostId, e.name, e.description, e.location, e.online ? 1 : 0, e.startsAt, e.endsAt, e.privacy, e.coverId, Date.now()],
  );
  await run("insert into event_responses (event_id, user_id, status, responded_at) values (?, ?, 'going', ?)", [id, hostId, Date.now()]);
  return id;
}

export async function cancelEvent(hostId: string, eventId: string) {
  const { rowsAffected } = await run("delete from events where id = ? and host_id = ?", [eventId, hostId]);
  return rowsAffected > 0;
}

export async function searchEvents(q: string, viewerId: string, limit = 30) {
  const like = `%${q.trim().toLowerCase()}%`;
  const { rows } = await run(
    `select ${CARD} from events e
     where (lower(e.name) like ?2 or lower(coalesce(e.description, '')) like ?2 or lower(coalesce(e.location, '')) like ?2) and ${CAN_SEE}
     order by coalesce(e.ends_at, e.starts_at) > ${NOW} desc, e.starts_at limit ?3`,
    [viewerId, like, limit],
  );
  return rows.map(toEventCard);
}

export async function profileEvents(userId: string, viewerId: string) {
  const { rows } = await run(
    `select ${CARD} from events e join event_responses pr on pr.event_id = e.id and pr.user_id = ?2 and pr.status = 'going'
     where coalesce(e.ends_at, e.starts_at) > ${NOW} and ${CAN_SEE} order by e.starts_at`,
    [viewerId, userId],
  );
  return rows.map(toEventCard);
}
