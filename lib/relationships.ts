import "server-only";
import { run } from "./db";
import { areFriends } from "./friends";
import { notify, unnotify } from "./notifications";
import { RELATIONSHIPS } from "./relationship-labels";

async function linkOf(userId: string) {
  const { rows } = await run("select relationship, partner_id, relationship_since from users where id = ?", [userId]);
  const r = rows[0];
  return { status: r?.relationship as string | null, partnerId: r?.partner_id as string | null, since: r?.relationship_since as string | null };
}

async function release(userId: string, partnerId: string) {
  await run("update users set relationship = null, partner_id = null, relationship_since = null where id = ? and partner_id = ?", [partnerId, userId]);
  await unnotify({ userId: partnerId, actorId: userId, type: "relationship_request" });
}

const pastDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Date.parse(date) <= Date.now();

export async function setRelationship(userId: string, status: string, partner: string, since: string) {
  const kind = RELATIONSHIPS.find(([key]) => key === status);
  if (status && !kind) return "Choose a relationship status from the list.";
  const partnerId = kind?.[2] ? partner || null : null;
  if (partnerId && !(await areFriends(userId, partnerId))) return "You can only add one of your friends.";
  if (since && !pastDate(since)) return "Choose a date that isn't in the future.";
  const before = await linkOf(userId);
  if (before.partnerId && before.partnerId !== partnerId) await release(userId, before.partnerId);
  await run("update users set relationship = ?, partner_id = ?, relationship_since = ? where id = ?", [status || null, partnerId, (kind?.[2] && since) || null, userId]);
  if (partnerId) {
    const theirs = await linkOf(partnerId);
    if (theirs.partnerId !== userId || theirs.status !== status) await notify({ userId: partnerId, actorId: userId, type: "relationship_request" });
  }
  return null;
}

export async function confirmRelationship(userId: string, fromId: string) {
  const theirs = await linkOf(fromId);
  if (theirs.partnerId !== userId || !(await areFriends(userId, fromId))) return;
  const mine = await linkOf(userId);
  if (mine.partnerId && mine.partnerId !== fromId) await release(userId, mine.partnerId);
  await run("update users set relationship = ?, partner_id = ?, relationship_since = ? where id = ?", [theirs.status, fromId, theirs.since, userId]);
  await notify({ userId: fromId, actorId: userId, type: "relationship_accept" });
}

export async function declineRelationship(userId: string, fromId: string) {
  const [mine, theirs] = await Promise.all([linkOf(userId), linkOf(fromId)]);
  if (theirs.partnerId === userId && !(mine.partnerId === fromId && mine.status === theirs.status)) {
    await run("update users set partner_id = null where id = ?", [fromId]);
  }
  await unnotify({ userId, actorId: fromId, type: "relationship_request" });
}
