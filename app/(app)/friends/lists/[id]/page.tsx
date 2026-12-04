import Link from "next/link";
import { Suspense } from "react";
import { ListEditor } from "@/components/friends/ListEditor";
import { Unavailable } from "@/components/shell/Unavailable";
import { getFriendList, LIST_NOTES } from "@/lib/friend-lists";
import { friendsOf } from "@/lib/friends";
import { currentUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

async function List({ params }: Props) {
  const { id } = await params;
  const me = await currentUser();
  const [list, friends] = await Promise.all([getFriendList(id, me.id), friendsOf(me.id)]);
  if (!list) return <Unavailable />;
  const pick = ({ id, name, username, avatar }: { id: string; name: string; username: string; avatar: string | null }) => ({ id, name, username, avatar });
  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <div>
        <Link href="/friends/lists" className="text-[13px] text-muted hover:underline">
          Custom lists
        </Link>
        <h1 className="text-[24px] font-bold">{list.name}</h1>
        <p className="text-[15px] text-muted">{LIST_NOTES[list.kind] ?? LIST_NOTES.custom}</p>
      </div>
      <ListEditor listId={list.id} custom={list.kind === "custom"} members={list.members.map(pick)} friends={friends.map(pick)} />
    </div>
  );
}

export default function FriendListPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto h-60 max-w-[680px] rounded-lg bg-card shadow-card" />}>
      <List params={params} />
    </Suspense>
  );
}
