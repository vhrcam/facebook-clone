"use server";

import { setMemoryNotifications } from "@/lib/memories";
import { currentUser } from "@/lib/session";

export async function saveMemoryNotifications(on: boolean) {
  const me = await currentUser();
  await setMemoryNotifications(me.id, on === true);
}
