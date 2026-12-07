"use server";

import { refresh } from "next/cache";
import { saveUpload } from "@/lib/media";
import * as pages from "@/lib/pages";
import { currentUser } from "@/lib/session";

export async function followPage(pageId: string) {
  const me = await currentUser();
  await pages.followPage(me.id, pageId);
  refresh();
}

export async function unfollowPage(pageId: string) {
  const me = await currentUser();
  await pages.unfollowPage(me.id, pageId);
  refresh();
}

export async function declinePageInvite(pageId: string) {
  const me = await currentUser();
  await pages.declinePageInvite(me.id, pageId);
  refresh();
}

export async function friendsToInvite(pageId: string) {
  const me = await currentUser();
  return pages.invitableFriends(me.id, pageId);
}

export async function inviteToPage(pageId: string, userIds: string[]) {
  const me = await currentUser();
  return pages.inviteToPage(me.id, pageId, userIds.slice(0, 100));
}

const text = (form: FormData, key: string, max: number) => (form.has(key) ? String(form.get(key)).trim().slice(0, max) : undefined);

export async function createPage(form: FormData) {
  const me = await currentUser();
  const name = text(form, "name", 75);
  const category = text(form, "category", 60);
  if (!name) return { error: "Give your Page a name." };
  if (!category) return { error: "Choose a category for your Page." };
  return pages.createPage(me.id, { name, category, bio: text(form, "bio", 255) || null });
}

export async function editPage(pageId: string, form: FormData) {
  const me = await currentUser();
  if (!(await pages.isPageOwner(pageId, me.id))) return "Only the Page's admin can change it.";
  const name = text(form, "name", 75);
  const category = text(form, "category", 60);
  if (name === "") return "Give your Page a name.";
  if (category === "") return "Choose a category for your Page.";
  const price = text(form, "price", 4);
  await pages.updatePage(pageId, {
    name,
    category,
    bio: text(form, "bio", 255),
    website: text(form, "website", 200),
    phone: text(form, "phone", 40),
    email: text(form, "email", 120),
    address: text(form, "address", 200),
    hours: text(form, "hours", 120),
    price: price === undefined || /^\${0,4}$/.test(price) ? price : undefined,
  });
  refresh();
  return null;
}

export async function changePagePhoto(pageId: string, kind: "avatar" | "cover", form: FormData) {
  const me = await currentUser();
  if (!(await pages.isPageOwner(pageId, me.id))) return "Only the Page's admin can change this photo.";
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size) return "Choose a photo.";
  try {
    const media = await saveUpload(file, me.id);
    await pages.updatePage(pageId, kind === "avatar" ? { avatarId: media.id } : { coverId: media.id });
  } catch (e) {
    return (e as Error).message;
  }
  refresh();
  return null;
}
