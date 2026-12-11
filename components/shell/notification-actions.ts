"use server";

import { ensureMemoryNotifications } from "@/lib/memories";
import { ensureBirthdayNotifications, listNotifications, markAllRead, markRead, markSeen, markUnread, removeNotification, unseenCount } from "@/lib/notifications";
import { currentUser } from "@/lib/session";

export async function loadNotifications(unread = false) {
  const user = await currentUser();
  await Promise.all([ensureBirthdayNotifications(user.id), ensureMemoryNotifications(user.id)]);
  const list = await listNotifications(user.id, { unread });
  await markSeen(user.id);
  return list;
}

export async function getUnseen() {
  const user = await currentUser();
  return unseenCount(user.id);
}

export async function readNotification(id: string) {
  const user = await currentUser();
  await markRead(user.id, id);
}

export async function readAllNotifications() {
  const user = await currentUser();
  await markAllRead(user.id);
}

export async function unreadNotification(id: string) {
  const user = await currentUser();
  await markUnread(user.id, id);
}

export async function deleteNotification(id: string) {
  const user = await currentUser();
  await removeNotification(user.id, id);
}
