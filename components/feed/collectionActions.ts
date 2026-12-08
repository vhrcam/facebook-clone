"use server";

import * as collections from "@/lib/collections";
import { canSee } from "@/lib/posts";
import { currentUser } from "@/lib/session";

const clean = (name: string) => String(name).trim().slice(0, 60);

export async function createCollection(name: string, postId?: string) {
  const me = await currentUser();
  const title = clean(name);
  if (!title) return null;
  const id = await collections.createCollection(me.id, title);
  if (postId && (await canSee(postId, me.id))) await collections.setInCollection(me.id, id, postId, true);
  return { id, name: title };
}

export async function toggleInCollection(collectionId: string, postId: string, on: boolean) {
  const me = await currentUser();
  if (on && !(await canSee(postId, me.id))) return false;
  return collections.setInCollection(me.id, collectionId, postId, on);
}

export async function renameCollection(id: string, name: string) {
  const me = await currentUser();
  const title = clean(name);
  return title ? collections.renameCollection(me.id, id, title) : false;
}

export async function deleteCollection(id: string) {
  const me = await currentUser();
  return collections.deleteCollection(me.id, id);
}
