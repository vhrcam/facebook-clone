"use server";

import { checkinPlaces } from "@/lib/pages";
import { currentUser } from "@/lib/session";

export async function placeSearch(q: string) {
  await currentUser();
  return checkinPlaces(String(q).slice(0, 100), 12);
}
