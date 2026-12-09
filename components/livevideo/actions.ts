"use server";

import { listComments } from "@/lib/comments";
import { answerViewer, endLive, goLive, joinLive, leaveLive } from "@/lib/livevideo";
import { canSee, isAudience } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export type LiveComment = { id: string; name: string; username: string; avatar: string | null; text: string; at: number };

export async function startLive(text: string, audience: string) {
  const me = await currentUser();
  if (!isAudience(audience)) return { error: "Choose who can see your live video." };
  return goLive(me.id, text, audience);
}

export async function stopLive(liveId: string) {
  const me = await currentUser();
  await endLive(me.id, liveId);
}

export async function sendAnswer(liveId: string, peerId: string, viewerId: string, sdp: string) {
  const me = await currentUser();
  await answerViewer(me.id, liveId, peerId, viewerId, sdp);
}

export async function watchLive(liveId: string, peerId: string, offer: string) {
  const me = await currentUser();
  return joinLive(me.id, liveId, peerId, offer);
}

export async function unwatchLive(liveId: string, peerId: string) {
  const me = await currentUser();
  await leaveLive(me.id, liveId, peerId);
}

export async function liveComments(postId: string): Promise<LiveComment[]> {
  const me = await currentUser();
  if (!(await canSee(postId, me.id))) return [];
  const { comments } = await listComments(postId, me.id, { sort: "newest", limit: 50 });
  return comments.reverse().map((c) => ({
    id: c.id,
    name: c.author.name,
    username: c.author.username,
    avatar: c.author.avatar,
    text: c.text || (c.gif ? "Sent a GIF" : c.sticker ? "Sent a sticker" : c.photo ? "Sent a photo" : ""),
    at: c.createdAt,
  }));
}
