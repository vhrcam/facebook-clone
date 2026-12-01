"use server";

import { requestCount } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export async function getRequestCount() {
  const user = await currentUser();
  return requestCount(user.id);
}
