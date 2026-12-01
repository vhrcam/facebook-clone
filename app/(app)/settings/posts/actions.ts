"use server";

import { refresh } from "next/cache";
import { updateAccount } from "@/lib/account";
import { currentUser } from "@/lib/session";

export async function setDefaultAudience(audience: string) {
  if (!["public", "friends", "only_me"].includes(audience)) return;
  const user = await currentUser();
  await updateAccount(user.id, { default_audience: audience });
  refresh();
}
