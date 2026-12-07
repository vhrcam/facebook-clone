import { areFriends } from "@/lib/friends";
import { groupById, isMember } from "@/lib/groups";
import { pageById } from "@/lib/pages";
import { currentUser } from "@/lib/session";
import { getUser } from "@/lib/users";
import { ComposerCard } from "./ComposerCard";
import { MeProvider } from "./me";

type Props = { targetId?: string; groupId?: string; pageId?: string; profile?: boolean; className?: string };

export async function Composer({ targetId, groupId, pageId, profile, className }: Props) {
  const me = await currentUser();
  const meCard = { id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience };
  if (pageId) {
    const page = await pageById(pageId);
    if (!page || page.ownerId !== me.id) return null;
    return (
      <MeProvider me={meCard}>
        <ComposerCard target={null} page={{ id: page.id, name: page.name, avatar: page.avatar }} className={className} />
      </MeProvider>
    );
  }
  const group = groupId && (await isMember(groupId, me.id)) ? await groupById(groupId) : null;
  if (groupId && !group) return null;
  const other = !group && targetId && targetId !== me.id ? targetId : null;
  const target = other && (await areFriends(me.id, other)) ? await getUser(other) : null;
  if (other && !target) return null;
  return (
    <MeProvider me={meCard}>
      <ComposerCard target={target} group={group && { id: group.id, name: group.name, privacy: group.privacy }} profile={profile} className={className} />
    </MeProvider>
  );
}
