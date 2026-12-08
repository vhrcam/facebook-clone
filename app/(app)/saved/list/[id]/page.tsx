import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionHeader } from "@/components/feed/Collections";
import { MeProvider } from "@/components/feed/me";
import { SavedList, SavedSkeleton } from "@/components/feed/SavedList";
import { collectionPosts, collections, getCollection, memberships } from "@/lib/collections";
import { currentUser } from "@/lib/session";

type Params = { params: Promise<{ id: string }> };

async function List({ params }: Params) {
  const { id } = await params;
  const me = await currentUser();
  const collection = /^[0-9a-f-]{36}$/.test(id) ? await getCollection(me.id, id) : null;
  if (!collection) notFound();
  const items = await collectionPosts(me.id, id);
  const [mine, member] = await Promise.all([collections(me.id), memberships(me.id, items.map((i) => i.post.id))]);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <CollectionHeader key={`header-${collection.id}`} collection={collection} count={items.length} />
      <SavedList
        key={`list-${collection.id}`}
        items={items.map((i) => ({ ...i, in: member.get(i.post.id) ?? [] }))}
        collections={mine.map(({ id, name }) => ({ id, name }))}
        collectionId={collection.id}
      />
    </MeProvider>
  );
}

export default function CollectionPage({ params }: Params) {
  return (
    <Suspense fallback={<SavedSkeleton />}>
      <List params={params} />
    </Suspense>
  );
}
