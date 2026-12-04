import { Suspense } from "react";
import { loadProfile } from "@/components/profile/data";
import { FriendsList } from "@/components/profile/FriendsList";
import { card } from "@/components/profile/IntroCards";
import { mutualMany } from "@/lib/friends";

type Props = { params: Promise<{ username: string }> };

async function Friends({ params }: Props) {
  const { viewer, friends, own } = await loadProfile((await params).username);
  const mutual = await mutualMany(viewer.id, friends.map((f) => f.id), 0);
  return (
    <section className={card}>
      <FriendsList
        own={own}
        viewerId={viewer.id}
        friends={friends.map(({ id, name, username, avatar }) => ({ id, name, username, avatar, mutual: id === viewer.id ? 0 : (mutual.get(id)?.count ?? 0) }))}
      />
    </section>
  );
}

export default function FriendsPage({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <Friends params={params} />
    </Suspense>
  );
}
