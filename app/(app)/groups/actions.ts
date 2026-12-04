"use server";

import { refresh } from "next/cache";
import * as groups from "@/lib/groups";
import { saveUpload } from "@/lib/media";
import { currentUser } from "@/lib/session";

export async function joinGroup(groupId: string) {
  const me = await currentUser();
  const state = await groups.joinGroup(me.id, groupId);
  refresh();
  return state;
}

export async function leaveGroup(groupId: string) {
  const me = await currentUser();
  await groups.leaveGroup(me.id, groupId);
  refresh();
}

export async function cancelGroupRequest(groupId: string) {
  const me = await currentUser();
  await groups.cancelJoinRequest(me.id, groupId);
  refresh();
}

export async function declineGroupInvite(groupId: string) {
  const me = await currentUser();
  await groups.declineInvite(me.id, groupId);
  refresh();
}

export async function answerGroupRequest(groupId: string, userId: string, approve: boolean) {
  const me = await currentUser();
  const ok = await groups.answerJoinRequest(me.id, groupId, userId, approve);
  refresh();
  return ok;
}

export async function inviteFriends(groupId: string, userIds: string[]) {
  const me = await currentUser();
  return groups.inviteToGroup(me.id, groupId, userIds.slice(0, 100));
}

export async function friendsToInvite(groupId: string) {
  const me = await currentUser();
  return groups.invitableFriends(me.id, groupId);
}

export async function createGroup(form: FormData) {
  const me = await currentUser();
  const name = String(form.get("name") ?? "").trim().slice(0, 75);
  const privacy = form.get("privacy") === "private" ? "private" : form.get("privacy") === "public" ? "public" : null;
  if (!name) return { error: "Give your group a name." };
  if (!privacy) return { error: "Choose who can see what's posted in your group." };
  const { id, slug } = await groups.createGroup(me.id, { name, privacy });
  const invites = form.getAll("invite").map(String);
  if (invites.length) await groups.inviteToGroup(me.id, id, invites);
  return { slug };
}

export async function editGroup(groupId: string, form: FormData) {
  const me = await currentUser();
  if (!(await groups.isAdmin(groupId, me.id))) return "Only admins can change this group.";
  const name = form.has("name") ? String(form.get("name")).trim().slice(0, 75) : undefined;
  if (name === "") return "Give your group a name.";
  const description = form.has("description") ? String(form.get("description")).trim().slice(0, 1000) || null : undefined;
  const current = await groups.groupById(groupId);
  const privacy = form.get("privacy") === "private" ? "private" : undefined;
  if (form.get("privacy") === "public" && current?.privacy === "private") return "Private groups can't be changed to public.";
  await groups.updateGroup(groupId, { name, description, privacy });
  refresh();
  return null;
}

export async function changeGroupCover(groupId: string, form: FormData) {
  const me = await currentUser();
  if (!(await groups.isAdmin(groupId, me.id))) return "Only admins can change the cover photo.";
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) return "Choose a photo.";
  try {
    const media = await saveUpload(file, me.id);
    await groups.updateGroup(groupId, { coverId: media.id });
  } catch (e) {
    return (e as Error).message;
  }
  refresh();
  return null;
}
