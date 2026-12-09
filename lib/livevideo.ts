import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { batch, placeholders, run } from "./db";
import { friendIds } from "./friends";
import { isOnline, publish } from "./live";
import { notify } from "./notifications";
import { canSee, createPost, postAudience, type Audience } from "./posts";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type LiveStatus = "live" | "ended";
export type LiveInfo = {
  id: string;
  postId: string;
  userId: string;
  status: LiveStatus;
  startedAt: number;
  endedAt: number | null;
  viewers: number;
  replay: boolean;
};
export type LiveCard = LiveInfo & { author: UserCard; text: string | null };

const COLUMNS = `lv.id, lv.post_id, lv.user_id, lv.status, lv.started_at, lv.ended_at, lv.replay_id,
  (select count(distinct v.user_id) from live_viewers v where v.live_id = lv.id and v.left_at is null) as viewers`;

const toInfo = (r: Row): LiveInfo => ({
  id: r.id as string,
  postId: r.post_id as string,
  userId: r.user_id as string,
  status: r.status as LiveStatus,
  startedAt: Number(r.started_at),
  endedAt: r.ended_at == null ? null : Number(r.ended_at),
  viewers: Number(r.viewers),
  replay: r.replay_id != null,
});

export async function getLive(id: string) {
  const { rows } = await run(`select ${COLUMNS} from live_videos lv where lv.id = ?`, [id]);
  return rows[0] ? toInfo(rows[0]) : null;
}

async function watchers(liveId: string) {
  const { rows } = await run("select distinct user_id from live_viewers where live_id = ? and left_at is null", [liveId]);
  return rows.map((r) => r.user_id as string);
}

async function sendCount(live: { id: string; userId: string }) {
  const ids = await watchers(live.id);
  await run("update live_videos set peak_viewers = max(peak_viewers, ?) where id = ?", [ids.length, live.id]);
  publish([live.userId, ...ids], { type: "broadcast", event: "count", liveId: live.id, viewers: ids.length });
}

async function settle(info: LiveInfo) {
  if (info.status !== "live" || isOnline(info.userId)) return info;
  await endLive(info.userId, info.id);
  return { ...info, status: "ended" as const, endedAt: Date.now(), viewers: 0 };
}

export async function goLive(userId: string, text: string, audience: Audience) {
  await endLivesFor(userId);
  const postId = await createPost({ authorId: userId, kind: "live", text: text.trim().slice(0, 5000) || null, audience });
  const liveId = randomUUID();
  await run("insert into live_videos (id, user_id, post_id, status, started_at) values (?, ?, ?, 'live', ?)", [liveId, userId, postId, Date.now()]);
  if (audience !== "only_me") for (const id of await friendIds(userId)) await notify({ userId: id, actorId: userId, type: "live", postId });
  return { liveId, postId };
}

export async function endLive(userId: string, liveId: string) {
  const live = await getLive(liveId);
  if (!live || live.userId !== userId || live.status !== "live") return;
  const ids = await watchers(liveId);
  const at = Date.now();
  await batch([
    { sql: "update live_videos set status = 'ended', ended_at = ? where id = ?", args: [at, liveId] },
    { sql: "update live_viewers set left_at = ? where live_id = ? and left_at is null", args: [at, liveId] },
  ]);
  publish([userId, ...ids], { type: "broadcast", event: "ended", liveId });
  publish(await postAudience(live.postId), { type: "post", postId: live.postId });
}

export async function saveReplay(userId: string, liveId: string, mediaId: string) {
  const live = await getLive(liveId);
  if (!live || live.userId !== userId || live.status !== "ended" || live.replay) return false;
  await batch([
    { sql: "insert into post_media (post_id, media_id, position) values (?, ?, 0)", args: [live.postId, mediaId] },
    { sql: "update live_videos set replay_id = ? where id = ?", args: [mediaId, liveId] },
  ]);
  publish(await postAudience(live.postId), { type: "post", postId: live.postId });
  return true;
}

export async function endLivesFor(userId: string) {
  const { rows } = await run("select id from live_videos where user_id = ? and status = 'live'", [userId]);
  for (const r of rows) await endLive(userId, r.id as string);
}

export async function joinLive(viewerId: string, liveId: string, peerId: string, offer: string) {
  const found = await getLive(liveId);
  if (!found || !(await canSee(found.postId, viewerId))) return { error: "unavailable" as const };
  const live = await settle(found);
  if (live.status !== "live") return { ended: true as const };
  if (viewerId !== live.userId) {
    await run(
      `insert into live_viewers (live_id, peer_id, user_id, joined_at) values (?, ?, ?, ?)
       on conflict (live_id, peer_id) do update set left_at = null, joined_at = excluded.joined_at`,
      [liveId, peerId, viewerId, Date.now()],
    );
  }
  publish(live.userId, { type: "broadcast", event: "join", liveId, peerId, viewerId, sdp: offer });
  if (viewerId !== live.userId) await sendCount(live);
  return { ok: true as const };
}

export async function answerViewer(userId: string, liveId: string, peerId: string, viewerId: string, answer: string) {
  const live = await getLive(liveId);
  if (!live || live.userId !== userId || live.status !== "live") return;
  publish(viewerId, { type: "broadcast", event: "answer", liveId, peerId, sdp: answer });
}

export async function leaveLive(viewerId: string, liveId: string, peerId: string) {
  const { rowsAffected } = await run("update live_viewers set left_at = ? where live_id = ? and peer_id = ? and user_id = ? and left_at is null", [
    Date.now(),
    liveId,
    peerId,
    viewerId,
  ]);
  const live = await getLive(liveId);
  if (!live || live.status !== "live") return;
  publish(live.userId, { type: "broadcast", event: "leave", liveId, peerId });
  if (rowsAffected) await sendCount(live);
}

export async function leaveLivesFor(userId: string) {
  const { rows } = await run("select live_id, peer_id from live_viewers where user_id = ? and left_at is null", [userId]);
  for (const r of rows) await leaveLive(userId, r.live_id as string, r.peer_id as string);
}

export async function liveByPosts(postIds: string[]) {
  const map = new Map<string, LiveInfo>();
  if (!postIds.length) return map;
  const { rows } = await run(`select ${COLUMNS} from live_videos lv where lv.post_id in (${placeholders(postIds.length)})`, postIds);
  for (const r of rows) {
    const info = await settle(toInfo(r));
    map.set(info.postId, info);
  }
  return map;
}

export async function liveNow(viewerId: string, limit = 24): Promise<LiveCard[]> {
  const { rows } = await run(
    `select ${COLUMNS}, p.text, ${CARD_COLUMNS.split(", ").map((c) => `u.${c} as u_${c}`).join(", ")}
     from live_videos lv join posts p on p.id = lv.post_id join users u on u.id = lv.user_id
     where lv.status = 'live' order by lv.started_at desc limit ?`,
    [limit],
  );
  const cards: LiveCard[] = [];
  for (const r of rows) {
    const info = await settle(toInfo(r));
    if (info.status !== "live" || !(await canSee(info.postId, viewerId))) continue;
    const author = toCard({ id: r.u_id, first_name: r.u_first_name, last_name: r.u_last_name, username: r.u_username, avatar_id: r.u_avatar_id, gender: r.u_gender } as never);
    cards.push({ ...info, author, text: (r.text as string | null) ?? null });
  }
  return cards;
}
