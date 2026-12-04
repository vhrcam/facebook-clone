"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as lists from "@/lib/friend-lists";
import { currentUser } from "@/lib/session";

export async function createList(form: FormData) {
  const me = await currentUser();
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  if (!name) return;
  const id = await lists.createFriendList(me.id, name);
  redirect(`/friends/lists/${id}`);
}

export async function deleteList(id: string) {
  const me = await currentUser();
  await lists.deleteFriendList(id, me.id);
  redirect("/friends/lists");
}

export async function setMember(listId: string, friendId: string, member: boolean) {
  const me = await currentUser();
  const ok = await lists.setListMember(listId, me.id, friendId, member);
  refresh();
  return ok;
}
