import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { SavedList, SavedSkeleton } from "@/components/feed/SavedList";
import { collections, memberships } from "@/lib/collections";
import { savedPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

async function Saved() {
  const me = await currentUser();
  const items = await savedPosts(me.id);
  const [mine, member] = await Promise.all([collections(me.id), memberships(me.id, items.map((i) => i.post.id))]);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <SavedList items={items.map((i) => ({ ...i, in: member.get(i.post.id) ?? [] }))} collections={mine.map(({ id, name }) => ({ id, name }))} />
    </MeProvider>
  );
}

export default function SavedPage() {
  return (
    <>
      <h2 className="mb-3 text-[17px] font-bold">All</h2>
      <Suspense fallback={<SavedSkeleton />}>
        <Saved />
      </Suspense>
    </>
  );
}
