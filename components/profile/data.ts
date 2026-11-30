import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { friendCount, friendsOf, mutualFriends, relationship } from "@/lib/friends";
import { currentUser } from "@/lib/session";
import { getProfile } from "@/lib/users";

export const loadProfile = cache(async (username: string) => {
  const [viewer, profile] = await Promise.all([currentUser(), getProfile(decodeURIComponent(username))]);
  if (!profile) notFound();
  const own = viewer.id === profile.id;
  const [rel, count, mutual, friends] = await Promise.all([
    relationship(viewer.id, profile.id),
    friendCount(profile.id),
    own ? Promise.resolve({ count: 0, users: [] }) : mutualFriends(viewer.id, profile.id, 0),
    friendsOf(profile.id),
  ]);
  return { viewer, profile, own, rel, count, mutual, friends };
});

const STATES: Record<string, string> = {
  Ohio: "OH", Illinois: "IL", Tennessee: "TN", Colorado: "CO", Texas: "TX", Kentucky: "KY", Pennsylvania: "PA", Michigan: "MI",
  Wisconsin: "WI", Minnesota: "MN", Missouri: "MO", Georgia: "GA", "North Carolina": "NC", Indiana: "IN", Arizona: "AZ", Oregon: "OR",
};

export const shortPlace = (place: string) => place.replace(/, (.+)$/, (_, state: string) => `, ${STATES[state] ?? state}`);
