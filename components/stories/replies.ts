"use server";

import { sendMessage } from "@/lib/messages";
import { currentUser } from "@/lib/session";
import { storyAuthor } from "@/lib/stories";

export async function replyToStory(storyId: string, text: string) {
  const me = await currentUser();
  const clean = text.trim().slice(0, 5000);
  const author = await storyAuthor(storyId, me.id);
  if (!clean || !author || author === me.id) return false;
  return !!(await sendMessage({ senderId: me.id, to: author, kind: "text", text: clean, storyId }));
}
