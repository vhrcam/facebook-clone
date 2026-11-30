"use server";

import { refresh } from "next/cache";
import { acceptRequest, cancelRequest, deleteRequest, dismissSuggestion, sendRequest, unfriend } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export async function confirmFriend(fromId: string) {
  const user = await currentUser();
  await acceptRequest(user.id, fromId);
}

export async function deleteFriendRequest(fromId: string) {
  const user = await currentUser();
  await deleteRequest(user.id, fromId);
}

export async function addFriend(toId: string) {
  const user = await currentUser();
  await sendRequest(user.id, toId);
}

export async function cancelFriendRequest(toId: string) {
  const user = await currentUser();
  await cancelRequest(user.id, toId);
}

export async function removeSuggestion(otherId: string) {
  const user = await currentUser();
  await dismissSuggestion(user.id, otherId);
}

export async function removeFriend(otherId: string) {
  const user = await currentUser();
  await unfriend(user.id, otherId);
  refresh();
}
