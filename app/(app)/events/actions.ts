"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as events from "@/lib/events";
import { saveUpload } from "@/lib/media";
import { currentUser } from "@/lib/session";

export async function rsvp(eventId: string, status: events.Rsvp) {
  const me = await currentUser();
  const result = await events.respond(me.id, eventId, status);
  refresh();
  return result;
}

export async function eventFriends(eventId: string) {
  const me = await currentUser();
  return events.invitableToEvent(me.id, eventId);
}

export async function inviteToEvent(eventId: string, userIds: string[]) {
  const me = await currentUser();
  return events.inviteToEvent(me.id, eventId, userIds.slice(0, 100));
}

export async function cancelEvent(eventId: string) {
  const me = await currentUser();
  await events.cancelEvent(me.id, eventId);
  redirect("/events/yours");
}

export async function createEvent(form: FormData) {
  const me = await currentUser();
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const startsAt = Number(form.get("startsAt"));
  const endsAt = form.get("endsAt") ? Number(form.get("endsAt")) : null;
  const privacy = String(form.get("privacy") ?? "public");
  const online = form.get("online") === "1";
  if (!name) return { error: "Give your event a name." };
  if (!Number.isFinite(startsAt)) return { error: "Choose a start date and time." };
  if (endsAt !== null && (!Number.isFinite(endsAt) || endsAt <= startsAt)) return { error: "The end time has to be after the start time." };
  if (privacy !== "public" && privacy !== "friends" && privacy !== "private") return { error: "Choose who can see your event." };
  let coverId: string | null = null;
  const cover = form.get("cover");
  if (cover instanceof File && cover.size) {
    try {
      coverId = (await saveUpload(cover, me.id)).id;
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  const id = await events.createEvent(me.id, {
    name,
    description: String(form.get("description") ?? "").trim().slice(0, 5000) || null,
    location: String(form.get("location") ?? "").trim().slice(0, 200) || null,
    online,
    startsAt,
    endsAt,
    privacy,
    coverId,
  });
  return { id };
}
