import { friendLists } from "@/lib/friend-lists";
import { currentUser } from "@/lib/session";
import { FeedsNav } from "./FeedsNav";

export async function closeFriends() {
  const me = await currentUser();
  return (await friendLists(me.id)).find((l) => l.kind === "close") ?? null;
}

export async function FeedsNavLoader() {
  const close = await closeFriends();
  return <FeedsNav manage={close ? `/friends/lists/${close.id}` : "/friends/lists"} />;
}
