import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { GlobeIcon, LockIcon } from "@/components/icons";
import { getGroup, inviterOf, memberPreview, requestCount } from "@/lib/groups";
import { currentUser } from "@/lib/session";
import { CoverButton } from "./CoverButton";
import { memberCount, privacyName } from "./format";
import { GroupActions } from "./GroupActions";
import { GroupTabs } from "./GroupTabs";
import { GroupsIcon } from "./icons";

export async function GroupHeader({ slug }: { slug: string }) {
  const me = await currentUser();
  const group = await getGroup(decodeURIComponent(slug), me.id);
  if (!group) notFound();
  const admin = group.membership === "admin";
  const [members, requests, inviter] = await Promise.all([
    memberPreview(group.id, me.id, 12),
    admin ? requestCount(group.id) : 0,
    group.membership === "invited" ? inviterOf(group.id, me.id) : null,
  ]);
  const Privacy = group.privacy === "private" ? LockIcon : GlobeIcon;
  return (
    <div className="relative bg-card shadow-card">
      {group.cover && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden" aria-hidden>
          <Image src={group.cover} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
        </div>
      )}
      <div className="relative mx-auto max-w-[1250px]">
        <div className="relative aspect-[1250/463] max-h-[463px] w-full overflow-hidden rounded-b-lg bg-btn">
          {group.cover ? (
            <Image src={group.cover} alt={`${group.name} cover photo`} fill sizes="1250px" priority className="object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-muted">
              <GroupsIcon width={96} height={96} />
            </span>
          )}
          {admin && <CoverButton groupId={group.id} label={group.cover ? "Edit" : "Add cover photo"} />}
        </div>
        <div className="mx-auto max-w-[1190px] px-4">
          {inviter && (
            <p className="mt-4 rounded-lg bg-blue-wash px-4 py-3 text-[15px]">
              <Link href={`/${inviter.username}`} className="font-semibold hover:underline">
                {inviter.name}
              </Link>{" "}
              invited you to join this group.
            </p>
          )}
          <h1 className="pt-5 text-[32px] font-bold leading-tight">
            <Link href={`/groups/${group.slug}`} className="hover:underline">
              {group.name}
            </Link>
          </h1>
          <p className="mt-1 flex items-center gap-1 text-[15px] text-muted">
            <Privacy width={14} height={14} />
            {privacyName(group.privacy)} ·{" "}
            {group.canSee ? (
              <Link href={`/groups/${group.slug}/members`} className="font-semibold hover:underline">
                {memberCount(group.members)}
              </Link>
            ) : (
              <span className="font-semibold">{memberCount(group.members)}</span>
            )}
          </p>
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 pt-3">
            <div className="flex">
              {members.map((m, i) => (
                <Link key={m.id} href={`/${m.username}`} title={m.name} className={i ? "-ml-2" : ""}>
                  <Avatar user={m} size={36} className="ring-2 ring-card" />
                </Link>
              ))}
            </div>
            <GroupActions key={group.membership} id={group.id} name={group.name} membership={group.membership} />
          </div>
          <div className="border-t border-divider" />
          <GroupTabs
            group={{ id: group.id, slug: group.slug, name: group.name, description: group.description, privacy: group.privacy }}
            canSee={group.canSee}
            admin={admin}
            requests={requests}
          />
        </div>
      </div>
    </div>
  );
}

export function GroupHeaderFallback() {
  return (
    <div className="bg-card shadow-card">
      <div className="mx-auto max-w-[1250px]">
        <div className="aspect-[1250/463] max-h-[463px] w-full rounded-b-lg bg-btn" />
        <div className="space-y-3 px-4 py-5">
          <span className="block h-8 w-80 rounded-full bg-btn" />
          <span className="block h-4 w-48 rounded-full bg-btn" />
        </div>
        <div className="h-[60px]" />
      </div>
    </div>
  );
}
