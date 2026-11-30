"use server";

import { notify, unnotify } from "@/lib/notifications";
import { canSee, postOwner } from "@/lib/posts";
import { postReactions, setPostReaction } from "@/lib/reactions";
import { currentUser } from "@/lib/session";
import { isReaction, type ReactionType } from "./reactions";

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
