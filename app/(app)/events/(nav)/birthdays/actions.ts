"use server";

import { areFriends } from "@/lib/friends";
import { notify } from "@/lib/notifications";
import { createPost } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export async function postBirthdayWish(friendId: string, text: string) {
  const user = await currentUser();
  const message = text.trim().slice(0, 500);
  if (!message || !(await areFriends(user.id, friendId))) return false;
  const postId = await createPost({ authorId: user.id, targetId: friendId, text: message, audience: "friends" });
  await notify({ userId: friendId, actorId: user.id, type: "timeline_post", postId });
  return true;
}
