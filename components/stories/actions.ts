"use server";

import { backgroundOf } from "@/components/feed/backgrounds";
import { report } from "@/lib/content-reports";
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

export async function muteStories(userId: string, on: boolean) {
  const me = await currentUser();
  return stories.setStoryMute(me.id, userId, on);
}

export async function mutedPeople() {
  const me = await currentUser();
  return stories.mutedStoryPeople(me.id);
}

export async function reportStory(storyId: string, reason: string) {
  const me = await currentUser();
  if (!(await stories.storyAuthor(storyId, me.id))) return false;
  return report(me.id, "story", storyId, reason);
}

export async function deleteStory(id: string) {
  const me = await currentUser();
  return stories.deleteStory(id, me.id);
}
