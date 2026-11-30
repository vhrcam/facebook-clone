"use server";

import * as comments from "@/lib/comments";
import { saveUpload } from "@/lib/media";
import { notify, unnotify } from "@/lib/notifications";
import { canSee, postOwner } from "@/lib/posts";
import { commentReactions, postReactions, setCommentReaction, setPostReaction } from "@/lib/reactions";
import { currentUser } from "@/lib/session";
import { isReaction, type CommentReaction, type ReactionType } from "./reactions";

export async function reactToPost(postId: string, type: ReactionType | null) {
  const me = await currentUser();
  if ((type !== null && !isReaction(type)) || !(await canSee(postId, me.id))) return null;
  await setPostReaction(postId, me.id, type);
  const owner = await postOwner(postId);
  if (owner) {
    const note = { userId: owner.authorId, actorId: me.id, type: "post_reaction" as const, postId };
    await (type ? notify(note) : unnotify(note));
  }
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
  if ((!text && !file) || !(await canSee(postId, me.id))) return null;
  let parentId = String(form.get("parentId") ?? "") || null;
  const parent = parentId ? await comments.commentInfo(parentId) : null;
  if (parentId && (!parent || parent.postId !== postId)) return null;
  if (parent?.parentId) parentId = parent.parentId;
  const media = file ? await saveUpload(file, me.id) : null;
  const id = await comments.addComment({ postId, parentId, authorId: me.id, text, mediaId: media?.id ?? null });
  const owner = await postOwner(postId);
  if (parent) await notify({ userId: parent.authorId, actorId: me.id, type: "comment_reply", postId, commentId: id });
  else if (owner) await notify({ userId: owner.authorId, actorId: me.id, type: "post_comment", postId, commentId: id });
  return comments.getComment(id, me.id);
}

export async function editComment(id: string, text: string) {
  const me = await currentUser();
  const clean = text.trim().slice(0, 8000);
  if (!clean || !(await comments.editComment(id, me.id, clean))) return null;
  return comments.getComment(id, me.id);
}

export async function deleteComment(id: string) {
  const me = await currentUser();
  const info = await comments.commentInfo(id);
  if (!info || (info.authorId !== me.id && info.postAuthorId !== me.id)) return false;
  await comments.deleteComment(id);
  return true;
}

export async function reactToComment(commentId: string, type: CommentReaction | null) {
  const me = await currentUser();
  const info = await comments.commentInfo(commentId);
  if ((type !== null && type !== "dislike" && !isReaction(type)) || !info || !(await canSee(info.postId, me.id))) return null;
  await setCommentReaction(commentId, me.id, type);
  const note = { userId: info.authorId, actorId: me.id, type: "comment_reaction" as const, postId: info.postId, commentId };
  await (type && type !== "dislike" ? notify(note) : unnotify(note));
  return (await commentReactions([commentId], me.id)).get(commentId)!;
}
