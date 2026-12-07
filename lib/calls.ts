import "server-only";
import { randomUUID } from "node:crypto";
import { batch, placeholders, run } from "./db";
import { areFriends } from "./friends";
import { publish } from "./live";
import { threadWith } from "./messages";
import { getUser } from "./users";

export type CallStatus = "ringing" | "active" | "ended" | "missed" | "declined";
export type CallInfo = { id: string; video: boolean; status: CallStatus; callerId: string; duration: number | null; at: number };
type CallRow = { id: string; threadId: string; callerId: string; calleeId: string; video: boolean; status: CallStatus; answeredAt: number | null };

const RING_MS = 45_000;

const peerOf = (u: { id: string; name: string; username: string; avatar: string | null }) => ({ id: u.id, name: u.name, username: u.username, avatar: u.avatar });

async function getCall(id: string): Promise<CallRow | null> {
  const { rows } = await run(
    `select c.id, c.thread_id, c.caller_id, c.video, c.status, c.answered_at,
       (select m.user_id from thread_members m where m.thread_id = c.thread_id and m.user_id != c.caller_id limit 1) as callee_id
     from calls c where c.id = ?`,
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id as string,
    threadId: r.thread_id as string,
    callerId: r.caller_id as string,
    calleeId: r.callee_id as string,
    video: Boolean(r.video),
    status: r.status as CallStatus,
    answeredAt: r.answered_at == null ? null : Number(r.answered_at),
  };
}

async function expireRinging() {
  await run("update calls set status = 'missed', ended_at = ? where status = 'ringing' and created_at < ?", [Date.now(), Date.now() - RING_MS]);
}

async function inCall(userId: string) {
  const { rows } = await run(
    "select 1 from calls c join thread_members m on m.thread_id = c.thread_id where m.user_id = ? and c.status in ('ringing', 'active') limit 1",
    [userId],
  );
  return rows.length > 0;
}

async function ensureThread(a: string, b: string) {
  const existing = await threadWith(a, b);
  if (existing) return existing;
  const id = randomUUID();
  const at = Date.now();
  await batch([
    { sql: "insert into threads (id, created_at, last_message_at) values (?, ?, ?)", args: [id, at, at] },
    { sql: "insert into thread_members (thread_id, user_id, last_read_at) values (?, ?, ?), (?, ?, 0)", args: [id, a, at, id, b] },
  ]);
  return id;
}

async function logCall(call: CallRow) {
  const id = randomUUID();
  const { rows } = await run("select last_message_at from threads where id = ?", [call.threadId]);
  const at = Math.max(Date.now(), Number(rows[0]?.last_message_at ?? 0) + 1);
  await batch([
    { sql: "insert into messages (id, thread_id, sender_id, kind, call_id, created_at) values (?, ?, ?, 'call', ?, ?)", args: [id, call.threadId, call.callerId, call.id, at] },
    { sql: "update threads set last_message_at = ? where id = ?", args: [at, call.threadId] },
    { sql: "update thread_members set last_read_at = ? where thread_id = ? and user_id = ?", args: [at, call.threadId, call.callerId] },
  ]);
  publish([call.callerId, call.calleeId], { type: "message", threadId: call.threadId, messageId: id, senderId: call.callerId });
}

export async function startCall(callerId: string, calleeId: string, video: boolean, offer: string) {
  if (callerId === calleeId) return { error: "You can't call yourself." };
  const [caller, callee] = await Promise.all([getUser(callerId), getUser(calleeId)]);
  if (!caller || !callee) return { error: "This person isn't available." };
  if (!(await threadWith(callerId, calleeId)) && !(await areFriends(callerId, calleeId))) return { error: `You can only call ${callee.firstName} after you've chatted.` };
  await expireRinging();
  if ((await inCall(calleeId)) || (await inCall(callerId))) return { busy: true as const, peer: peerOf(callee) };
  const threadId = await ensureThread(callerId, calleeId);
  const id = randomUUID();
  await run("insert into calls (id, thread_id, caller_id, video, status, created_at) values (?, ?, ?, ?, 'ringing', ?)", [id, threadId, callerId, video ? 1 : 0, Date.now()]);
  publish(calleeId, { type: "call", event: "ring", callId: id, from: peerOf(caller), video, sdp: offer });
  return { callId: id, peer: peerOf(callee) };
}

export async function answerCall(userId: string, callId: string, answer: string) {
  const call = await getCall(callId);
  if (!call || call.calleeId !== userId) return false;
  const { rowsAffected } = await run("update calls set status = 'active', answered_at = ? where id = ? and status = 'ringing'", [Date.now(), callId]);
  if (!rowsAffected) return false;
  publish(call.callerId, { type: "call", event: "answer", callId, sdp: answer });
  publish(userId, { type: "call", event: "taken", callId });
  return true;
}

export async function declineCall(userId: string, callId: string) {
  const call = await getCall(callId);
  if (!call || call.calleeId !== userId) return;
  const { rowsAffected } = await run("update calls set status = 'declined', ended_at = ? where id = ? and status = 'ringing'", [Date.now(), callId]);
  if (!rowsAffected) return;
  publish(call.callerId, { type: "call", event: "declined", callId });
  publish(userId, { type: "call", event: "taken", callId });
  await logCall({ ...call, status: "declined" });
}

export async function endCall(userId: string, callId: string) {
  const call = await getCall(callId);
  if (!call || (call.callerId !== userId && call.calleeId !== userId)) return;
  const status = call.status === "ringing" ? "missed" : "ended";
  const { rowsAffected } = await run("update calls set status = ?, ended_at = ? where id = ? and status in ('ringing', 'active')", [status, Date.now(), callId]);
  if (!rowsAffected) return;
  publish(userId === call.callerId ? call.calleeId : call.callerId, { type: "call", event: "ended", callId });
  await logCall({ ...call, status });
}

export async function endCallsFor(userId: string) {
  const { rows } = await run(
    "select c.id from calls c join thread_members m on m.thread_id = c.thread_id where m.user_id = ? and c.status in ('ringing', 'active')",
    [userId],
  );
  for (const r of rows) await endCall(userId, r.id as string);
}

export async function callsByIds(ids: string[]) {
  const map = new Map<string, CallInfo>();
  if (!ids.length) return map;
  const { rows } = await run(`select id, video, status, caller_id, created_at, answered_at, ended_at from calls where id in (${placeholders(ids.length)})`, ids);
  for (const r of rows) {
    map.set(r.id as string, {
      id: r.id as string,
      video: Boolean(r.video),
      status: r.status as CallStatus,
      callerId: r.caller_id as string,
      duration: r.answered_at != null && r.ended_at != null ? Number(r.ended_at) - Number(r.answered_at) : null,
      at: Number(r.created_at),
    });
  }
  return map;
}
