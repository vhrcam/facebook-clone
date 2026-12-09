"use server";

import { report } from "@/lib/content-reports";
import { parseGif } from "@/components/feed/gif";
import { stickerOf } from "@/components/feed/stickerPacks";
import { saveUpload } from "@/lib/media";
import * as messages from "@/lib/messages";
import { currentUser } from "@/lib/session";

export async function sendMessage(form: FormData) {
  const me = await currentUser();
  const to = String(form.get("to") ?? "");
  const audio = form.get("audio");
  if (audio instanceof File && audio.size) {
    const media = await saveUpload(audio, me.id);
    return media.audio ? messages.sendMessage({ senderId: me.id, to, kind: "audio", mediaId: media.id }) : null;
  }
  const photo = form.get("photo");
  if (photo instanceof File && photo.size) {
    const media = await saveUpload(photo, me.id);
    return messages.sendMessage({ senderId: me.id, to, kind: "photo", mediaId: media.id });
  }
  if (form.get("like")) return messages.sendMessage({ senderId: me.id, to, kind: "like" });
  const sticker = String(form.get("sticker") ?? "");
  if (sticker) return stickerOf(sticker) ? messages.sendMessage({ senderId: me.id, to, kind: "sticker", sticker }) : null;
  if (form.get("gif")) {
    const gif = parseGif(form.get("gif"));
    return gif ? messages.sendMessage({ senderId: me.id, to, kind: "gif", gif: JSON.stringify(gif) }) : null;
  }
  const text = String(form.get("text") ?? "").trim().slice(0, 5000);
  return text ? messages.sendMessage({ senderId: me.id, to, kind: "text", text }) : null;
}

export async function markRead(threadId: string) {
  const me = await currentUser();
  await messages.markRead(threadId, me.id);
}

export async function markAllRead() {
  const me = await currentUser();
  await messages.markAllRead(me.id);
}

export async function archiveChat(threadId: string, on: boolean) {
  const me = await currentUser();
  return messages.archiveChat(threadId, me.id, on);
}

export async function muteChat(threadId: string, minutes: number | null) {
  const me = await currentUser();
  return messages.muteChat(threadId, me.id, minutes);
}

export async function deleteChat(threadId: string) {
  const me = await currentUser();
  return messages.clearChat(threadId, me.id);
}

export async function reportChat(threadId: string, reason: string) {
  const me = await currentUser();
  if (!(await messages.memberIds(threadId)).includes(me.id)) return false;
  return report(me.id, "chat", threadId, reason);
}

export async function startChat(ids: string[], form: FormData) {
  const me = await currentUser();
  const people = [...new Set(ids)].filter((id) => id !== me.id).slice(0, 50);
  const to = people.length === 1 ? people[0] : people.length > 1 ? await messages.createGroupChat(me.id, people) : null;
  if (!to) return null;
  form.set("to", to);
  const sent = await sendMessage(form);
  return sent && { threadId: sent.threadId, group: people.length > 1 };
}

export async function renameChat(threadId: string, name: string) {
  const me = await currentUser();
  return messages.renameGroupChat(threadId, me.id, name);
}

export async function addPeople(threadId: string, ids: string[]) {
  const me = await currentUser();
  return messages.addToGroupChat(threadId, me.id, ids);
}

export async function leaveChat(threadId: string) {
  const me = await currentUser();
  return messages.leaveGroupChat(threadId, me.id);
}
