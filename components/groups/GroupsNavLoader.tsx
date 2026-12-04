import { connection } from "next/server";
import { joinedGroups } from "@/lib/groups";
import { currentUser } from "@/lib/session";
import { GroupsNav } from "./GroupsNav";

export async function GroupsNavLoader() {
  const me = await currentUser();
  const joined = await joinedGroups(me.id);
  await connection();
  return (
    <GroupsNav
      joined={joined.map(({ id, slug, name, cover, lastPostAt, visitedAt }) => ({ id, slug, name, cover, lastPostAt, visitedAt }))}
      now={Date.now()}
    />
  );
}
