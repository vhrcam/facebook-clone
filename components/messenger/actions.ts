"use server";

import { saveUpload } from "@/lib/media";
import * as messages from "@/lib/messages";
import { currentUser } from "@/lib/session";

export async function sendMessage(form: FormData) {
  const me = await currentUser();
  const to = String(form.get("to") ?? "");
  const photo = form.get("photo");
  if (photo instanceof File && photo.size) {
    const media = await saveUpload(photo, me.id);
    return messages.sendMessage({ senderId: me.id, to, kind: "photo", mediaId: media.id });
  }
  if (form.get("like")) return messages.sendMessage({ senderId: me.id, to, kind: "like" });
  const text = String(form.get("text") ?? "").trim().slice(0, 5000);
  return text ? messages.sendMessage({ senderId: me.id, to, kind: "text", text }) : null;
}

export async function markRead(threadId: string) {
  const me = await currentUser();
  await messages.markRead(threadId, me.id);
}
