"use server";

import { friendsSince, mutualFriends, relationship } from "@/lib/friends";
import { currentUser } from "@/lib/session";
import { getProfile } from "@/lib/users";

export async function getHoverCard(username: string) {
  const viewer = await currentUser();
  const profile = await getProfile(username);
  if (!profile) return null;
  const self = profile.id === viewer.id;
  const [rel, mutual, since] = await Promise.all([
    relationship(viewer.id, profile.id),
    self ? null : mutualFriends(viewer.id, profile.id, 2),
    self ? null : friendsSince(viewer.id, profile.id),
  ]);
  return {
    user: { id: profile.id, name: profile.name, username: profile.username, avatar: profile.avatar },
    rel,
    city: profile.city,
    work: profile.work,
    school: profile.school,
    since,
    mutual: mutual?.count ? { count: mutual.count, names: mutual.users.map((u) => u.name) } : null,
  };
}

export type HoverCardData = NonNullable<Awaited<ReturnType<typeof getHoverCard>>>;
