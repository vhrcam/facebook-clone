import { areFriends } from "@/lib/friends";
import { groupById, isMember } from "@/lib/groups";
import { currentUser } from "@/lib/session";
import { getUser } from "@/lib/users";
import { ComposerCard } from "./ComposerCard";
import { MeProvider } from "./me";

export async function Composer({ targetId, groupId, profile, className }: { targetId?: string; groupId?: string; profile?: boolean; className?: string }) {
  const me = await currentUser();
  const group = groupId && (await isMember(groupId, me.id)) ? await groupById(groupId) : null;
  if (groupId && !group) return null;
  const other = !group && targetId && targetId !== me.id ? targetId : null;
  const target = other && (await areFriends(me.id, other)) ? await getUser(other) : null;
  if (other && !target) return null;
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <ComposerCard target={target} group={group && { id: group.id, name: group.name, privacy: group.privacy }} profile={profile} className={className} />
    </MeProvider>
  );
}
