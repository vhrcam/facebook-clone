import { areFriends } from "@/lib/friends";
import { currentUser } from "@/lib/session";
import { getUser } from "@/lib/users";
import { ComposerCard } from "./ComposerCard";
import { MeProvider } from "./me";

export async function Composer({ targetId, profile, className }: { targetId?: string; profile?: boolean; className?: string }) {
  const me = await currentUser();
  const other = targetId && targetId !== me.id ? targetId : null;
  const target = other && (await areFriends(me.id, other)) ? await getUser(other) : null;
  if (other && !target) return null;
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <ComposerCard target={target} profile={profile} className={className} />
    </MeProvider>
  );
}
