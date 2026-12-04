import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateGroup } from "@/components/groups/CreateGroup";
import { friendsOf } from "@/lib/friends";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create group" };

async function Form() {
  const me = await currentUser();
  const friends = await friendsOf(me.id);
  return (
    <CreateGroup
      me={{ id: me.id, name: me.name, username: me.username, avatar: me.avatar }}
      friends={friends.map(({ id, name, username, avatar }) => ({ id, name, username, avatar }))}
    />
  );
}

export default function CreateGroupPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-56px)] w-[360px] bg-card" />}>
      <Form />
    </Suspense>
  );
}
