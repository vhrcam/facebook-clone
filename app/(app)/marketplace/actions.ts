"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as market from "@/lib/marketplace";
import { saveUpload } from "@/lib/media";
import { sendMessage } from "@/lib/messages";
import { currentUser } from "@/lib/session";

export async function toggleSavedListing(listingId: string, saved: boolean) {
  const me = await currentUser();
  await market.saveListing(me.id, listingId, saved);
  return saved;
}

export async function messageSeller(listingId: string, text: string) {
  const me = await currentUser();
  const listing = await market.getListingCard(listingId);
  if (!listing || listing.sellerId === me.id) return null;
  const clean = text.trim().slice(0, 2000) || "Hi, is this available?";
  const sent = await sendMessage({ senderId: me.id, to: listing.sellerId, kind: "text", text: clean, listingId });
  return sent ? listing.sellerId : null;
}

export async function markListing(listingId: string, status: "active" | "sold") {
  const me = await currentUser();
  const ok = await market.setListingStatus(listingId, me.id, status);
  refresh();
  return ok;
}

export async function deleteListing(listingId: string) {
  const me = await currentUser();
  const ok = await market.removeListing(listingId, me.id);
  refresh();
  return ok;
}

export async function deleteListingAndLeave(listingId: string) {
  const me = await currentUser();
  await market.removeListing(listingId, me.id);
  redirect("/marketplace/you/selling");
}

export async function createListing(form: FormData) {
  const me = await currentUser();
  const listing = {
    title: String(form.get("title") ?? "").trim().slice(0, 100),
    price: Number(String(form.get("price") ?? "").replace(/[$,\s]/g, "") || "NaN"),
    category: String(form.get("category") ?? ""),
    condition: String(form.get("condition") ?? ""),
    description: String(form.get("description") ?? "").trim().slice(0, 5000) || null,
    location: String(form.get("location") ?? "").trim().slice(0, 100) || null,
  };
  const problem = market.checkListing(listing);
  if (problem) return { error: problem };
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 10);
  if (!files.length) return { error: "Add at least one photo." };
  const mediaIds: string[] = [];
  try {
    for (const file of files) mediaIds.push((await saveUpload(file, me.id)).id);
  } catch (e) {
    return { error: (e as Error).message };
  }
  return { id: await market.createListing(me.id, listing, mediaIds) };
}
