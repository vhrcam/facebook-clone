"use server";

import { backgroundOf } from "@/components/feed/backgrounds";
import { saveUpload } from "@/lib/media";
import { currentUser } from "@/lib/session";
import * as stories from "@/lib/stories";

export async function createStory(form: FormData) {
  const me = await currentUser();
  const photo = form.get("photo");
  if (photo instanceof File && photo.size) {
    const media = await saveUpload(photo, me.id);
    return stories.createStory({ authorId: me.id, mediaId: media.id });
  }
  const text = String(form.get("text") ?? "").trim().slice(0, 250);
  const background = backgroundOf(String(form.get("background") ?? ""))?.key ?? "ocean";
  return text ? stories.createStory({ authorId: me.id, text, background }) : null;
}

export async function viewStory(id: string) {
  const me = await currentUser();
  await stories.markViewed(id, me.id);
}

export async function deleteStory(id: string) {
  const me = await currentUser();
  return stories.deleteStory(id, me.id);
}
