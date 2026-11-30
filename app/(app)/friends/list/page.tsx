import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton } from "@/components/friends/sections";
import { FriendTile } from "@/components/profile/IntroCards";
import { friendsOf } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "All friends" };

async function AllFriends() {
  const user = await currentUser();
  const friends = await friendsOf(user.id);
  return (
    <section>
      <h2 className="mb-1 text-[20px] font-bold">All friends</h2>
      <p className="mb-4 text-[15px] text-muted">{friends.length} friends</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
        {friends.map((f) => (
          <FriendTile key={f.id} friend={f} size="lg" />
        ))}
      </div>
    </section>
  );
}

export default function AllFriendsPage() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <AllFriends />
    </Suspense>
  );
}
