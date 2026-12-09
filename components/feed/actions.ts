"use server";

import * as ads from "@/lib/ads";
import { setAdHidden, setAdvertiserHidden } from "@/lib/ads";
import * as comments from "@/lib/comments";
import { feedPage } from "@/lib/feed";
import { friendIds, friendsOf } from "@/lib/friends";
import { groupById, groupMembers, isMember } from "@/lib/groups";
import { isPageOwner, isPlace } from "@/lib/pages";
import { publish } from "@/lib/live";
import { saveUpload } from "@/lib/media";
import { notify, unnotify } from "@/lib/notifications";
import * as posts from "@/lib/posts";
import { canSee, postAudience, postOwner } from "@/lib/posts";
import { commentReactions, postReactions, reactors, setCommentReaction, setPostReaction } from "@/lib/reactions";
import { currentUser } from "@/lib/session";
import { BACKGROUND_MAX, backgroundOf } from "./backgrounds";
import { FEELINGS } from "./feelings";
import { parseLifeEvent } from "./lifeEvents";
import { parseGif } from "./gif";
import { stickerOf } from "./stickerPacks";
import { isReaction, type CommentReaction, type ReactionType } from "./reactions";

async function signal(postId: string) {
  publish(await postAudience(postId), { type: "post", postId });
}

export async function reactToPost(postId: string, type: ReactionType | null) {
  const me = await currentUser();
  if ((type !== null && !isReaction(type)) || !(await canSee(postId, me.id))) return null;
  await setPostReaction(postId, me.id, type);
  const owner = await postOwner(postId);
  if (owner) {
    const note = { userId: owner.authorId, actorId: me.id, type: "post_reaction" as const, postId };
    await (type ? notify(note) : unnotify(note));
  }
  await signal(postId);
  return (await postReactions([postId], me.id)).get(postId)!;
}

export async function loadComments(postId: string, sort: comments.CommentSort, offset: number) {
  const me = await currentUser();
  if (!(await canSee(postId, me.id))) return { comments: [], more: false };
  return comments.listComments(postId, me.id, { sort, offset });
}

export async function loadReplies(commentId: string) {
  const me = await currentUser();
  const info = await comments.commentInfo(commentId);
  if (!info || !(await canSee(info.postId, me.id))) return [];
  return comments.listReplies(commentId, me.id);
}

export async function addComment(form: FormData) {
  const me = await currentUser();
  const postId = String(form.get("postId") ?? "");
  const text = String(form.get("text") ?? "").trim().slice(0, 8000) || null;
  const photo = form.get("photo");
  const file = photo instanceof File && photo.size ? photo : null;
  const sticker = stickerOf(form.get("sticker")) ? String(form.get("sticker")) : null;
  const gif = sticker ? null : parseGif(form.get("gif"));
  if ((!text && !file && !sticker && !gif) || !(await canSee(postId, me.id))) return null;
  const owner = await postOwner(postId);
  if (owner?.groupId && !(await isMember(owner.groupId, me.id))) return null;
  let parentId = String(form.get("parentId") ?? "") || null;
  const parent = parentId ? await comments.commentInfo(parentId) : null;
  if (parentId && (!parent || parent.postId !== postId)) return null;
  if (parent?.parentId) parentId = parent.parentId;
  const media = file && !sticker && !gif ? await saveUpload(file, me.id) : null;
  const id = await comments.addComment({ postId, parentId, authorId: me.id, text: sticker ? null : text, mediaId: media?.id ?? null, sticker, gif: gif && JSON.stringify(gif) });
  if (parent) await notify({ userId: parent.authorId, actorId: me.id, type: "comment_reply", postId, commentId: id });
  else if (owner) await notify({ userId: owner.authorId, actorId: me.id, type: "post_comment", postId, commentId: id });
  await signal(postId);
  return comments.getComment(id, me.id);
}

export async function editComment(id: string, text: string) {
  const me = await currentUser();
  const clean = text.trim().slice(0, 8000);
  if (!clean || !(await comments.editComment(id, me.id, clean))) return null;
  const updated = await comments.getComment(id, me.id);
  if (updated) await signal(updated.postId);
  return updated;
}

export async function deleteComment(id: string) {
  const me = await currentUser();
  const info = await comments.commentInfo(id);
  if (!info || (info.authorId !== me.id && info.postAuthorId !== me.id)) return false;
  await comments.deleteComment(id);
  await signal(info.postId);
  return true;
}

export async function reactToComment(commentId: string, type: CommentReaction | null) {
  const me = await currentUser();
  const info = await comments.commentInfo(commentId);
  if ((type !== null && type !== "dislike" && !isReaction(type)) || !info || !(await canSee(info.postId, me.id))) return null;
  await setCommentReaction(commentId, me.id, type);
  const note = { userId: info.authorId, actorId: me.id, type: "comment_reaction" as const, postId: info.postId, commentId };
  await (type && type !== "dislike" ? notify(note) : unnotify(note));
  await signal(info.postId);
  return (await commentReactions([commentId], me.id)).get(commentId)!;
}

async function privateMembers(groupId: string | null | undefined, viewerId: string) {
  if (!groupId || (await groupById(groupId))?.privacy !== "private") return null;
  return new Set((await groupMembers(groupId, viewerId)).map((m) => m.id));
}

export async function tagSuggestions(groupId?: string) {
  const me = await currentUser();
  const [friends, members] = await Promise.all([friendsOf(me.id), privateMembers(groupId, me.id)]);
  return members ? friends.filter((f) => members.has(f.id)) : friends;
}

async function readDraft(form: FormData, userId: string, existing: string[] = [], plain = false) {
  const text = String(form.get("text") ?? "").trim().slice(0, 63206) || null;
  const audience = String(form.get("audience") ?? "");
  const feelingKey = String(form.get("feeling") ?? "");
  const feeling = FEELINGS.some(([f]) => f === feelingKey) ? feelingKey : null;
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const keep = form.getAll("keep").map(String).filter((id) => existing.includes(id));
  const friends = new Set(await friendIds(userId));
  const tagIds = [...new Set(form.getAll("tags").map(String))].filter((id) => friends.has(id));
  const place = String(form.get("placeId") ?? "");
  const placeId = place && (await isPlace(place)) ? place : null;
  const lifeEvent = plain ? null : parseLifeEvent(form.get("lifeEvent"));
  if (!posts.isAudience(audience) || keep.length + files.length > 10) return null;
  if (!text && !files.length && !keep.length && !feeling && !tagIds.length && !placeId && !lifeEvent) return null;
  const bg = !files.length && !keep.length && !lifeEvent && text && text.length <= BACKGROUND_MAX ? (backgroundOf(String(form.get("background") ?? ""))?.key ?? null) : null;
  const photoIds = [...keep];
  for (const file of files) photoIds.push((await saveUpload(file, userId)).id);
  return { text, audience, feeling, background: bg, tagIds, photoIds, placeId, lifeEvent };
}

export async function createPost(form: FormData) {
  const me = await currentUser();
  const pageId = String(form.get("pageId") ?? "") || null;
  if (pageId && !(await isPageOwner(pageId, me.id))) return null;
  const groupId = pageId ? null : String(form.get("groupId") ?? "") || null;
  const targetId = groupId || pageId ? null : String(form.get("targetId") ?? "") || null;
  if (groupId && !(await isMember(groupId, me.id))) return null;
  if (targetId && targetId !== me.id && !(await friendIds(me.id)).includes(targetId)) return null;
  const draft = await readDraft(form, me.id, [], !!(pageId || groupId));
  if (!draft) return null;
  if (pageId) Object.assign(draft, { audience: "public", tagIds: [] });
  const members = await privateMembers(groupId, me.id);
  if (members) draft.tagIds = draft.tagIds.filter((id) => members.has(id));
  const id = await posts.createPost({ authorId: me.id, targetId: targetId === me.id ? null : targetId, groupId, pageId, ...draft });
  if (form.get("setDefault") === "1" && !groupId && !pageId) await posts.setDefaultAudience(me.id, draft.audience);
  for (const userId of draft.tagIds) await notify({ userId, actorId: me.id, type: "tag", postId: id });
  if (targetId && targetId !== me.id) await notify({ userId: targetId, actorId: me.id, type: "timeline_post", postId: id });
  if (groupId)
    for (const m of await groupMembers(groupId, me.id))
      if (m.friend && !draft.tagIds.includes(m.id)) await notify({ userId: m.id, actorId: me.id, type: "group_post", postId: id, groupId });
  return posts.getPost(id, me.id);
}

export async function editPost(postId: string, form: FormData) {
  const me = await currentUser();
  const current = await posts.getPost(postId, me.id);
  if (!current || current.author.id !== me.id) return null;
  const draft = await readDraft(form, me.id, current.photos.map((p) => p.id), !!(current.page || current.group));
  if (!draft) return null;
  const members = await privateMembers(current.group?.id, me.id);
  if (members) draft.tagIds = draft.tagIds.filter((id) => members.has(id));
  const audience = await postAudience(postId);
  if (!(await posts.updatePost(postId, me.id, draft))) return null;
  publish([...new Set([...audience, ...(await postAudience(postId))])], { type: "post", postId });
  const before = new Set(current.tags.map((t) => t.id));
  for (const userId of draft.tagIds) if (!before.has(userId)) await notify({ userId, actorId: me.id, type: "tag", postId });
  for (const userId of before) if (!draft.tagIds.includes(userId)) await unnotify({ userId, actorId: me.id, type: "tag", postId });
  return posts.getPost(postId, me.id);
}

export async function savePost(postId: string, saved: boolean) {
  const me = await currentUser();
  if (!(await canSee(postId, me.id))) return false;
  await posts.setSaved(postId, me.id, saved);
  return true;
}

export async function hidePost(postId: string, hidden: boolean) {
  const me = await currentUser();
  await posts.setHidden(postId, me.id, hidden);
  return true;
}

export async function deletePost(postId: string) {
  const me = await currentUser();
  const audience = await postAudience(postId);
  const deleted = await posts.deletePost(postId, me.id);
  if (deleted) publish(audience, { type: "post", postId });
  return deleted;
}

export async function sharePost(postId: string, text: string, audience: string) {
  const me = await currentUser();
  if (!posts.isAudience(audience) || !(await canSee(postId, me.id))) return null;
  const originalId = (await postOwner(postId))?.sharedPostId ?? postId;
  const original = await postOwner(originalId);
  if (!original || !(await canSee(originalId, me.id))) return null;
  if (original.groupId && (await groupById(original.groupId))?.privacy === "private") return null;
  const id = await posts.createPost({ authorId: me.id, text: text.trim().slice(0, 63206) || null, audience, sharedPostId: originalId });
  await notify({ userId: original.authorId, actorId: me.id, type: "share", postId: id });
  await signal(originalId);
  return posts.getPost(id, me.id);
}

export async function loadReactors(postId: string) {
  const me = await currentUser();
  if (!(await canSee(postId, me.id))) return [];
  return reactors(postId);
}

export async function hideAd(adId: string, hidden: boolean) {
  const me = await currentUser();
  await setAdHidden(me.id, adId, hidden);
  return true;
}

export async function hideAdvertiser(adId: string, hidden: boolean) {
  const me = await currentUser();
  await setAdvertiserHidden(me.id, adId, hidden);
  return true;
}

export async function reportAd(adId: string, reason: string) {
  const me = await currentUser();
  return ads.reportAd(me.id, adId, reason);
}

export async function adContact() {
  const me = await currentUser();
  return ads.contactOf(me.id);
}

export async function submitAdForm(adId: string, contact: { name: string; email: string }, answers: Record<string, string>) {
  const me = await currentUser();
  return ads.submitLead(me.id, adId, contact, answers);
}

export async function placeAdOrder(adId: string, cart: { id: string; qty: number }[], ship: ads.Shipping) {
  const me = await currentUser();
  return ads.placeOrder(me.id, adId, cart, ship);
}

export async function profileYears(userId: string) {
  const me = await currentUser();
  return posts.postYears(userId, me.id);
}

export async function manageablePosts() {
  const me = await currentUser();
  return (await feedPage({ kind: "profile", userId: me.id }, me.id, null, 60)).posts;
}

export async function hideFromProfile(postIds: string[]) {
  const me = await currentUser();
  await posts.hideFromProfile(me.id, postIds.slice(0, 100));
  return true;
}

export async function deletePosts(postIds: string[]) {
  let deleted = 0;
  for (const id of postIds.slice(0, 100)) if (await deletePost(id)) deleted++;
  return deleted;
}
