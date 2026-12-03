"use server";

import { refresh } from "next/cache";
import { confirmRelationship, declineRelationship, setRelationship } from "@/lib/relationships";
import { currentUser } from "@/lib/session";

export async function saveRelationship(status: string, partnerId: string, since: string) {
  const user = await currentUser();
  const error = await setRelationship(user.id, status, partnerId, since);
  refresh();
  return error;
}

export async function answerRelationship(fromId: string, accept: boolean) {
  const user = await currentUser();
  await (accept ? confirmRelationship : declineRelationship)(user.id, fromId);
}
