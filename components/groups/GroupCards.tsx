import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import type { JoinedGroup, SuggestedGroup } from "@/lib/groups";
import { longAgo } from "@/lib/time";
import { activity, friendsLine, memberCount } from "./format";
import { GroupThumb } from "./GroupsNav";
import { GroupsIcon } from "./icons";
import { JoinButton } from "./JoinButton";
import { JoinedMenu } from "./JoinedMenu";

export function DiscoverCard({ group }: { group: SuggestedGroup }) {
  const busy = activity(group.postsThisWeek);
  const friends = friendsLine(group.friends, group.friendCount);
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-card shadow-card">
      <Link href={`/groups/${group.slug}`} className="relative block aspect-[16/9] bg-btn">
        {group.cover ? (
          <Image src={group.cover} alt="" fill sizes="320px" className="object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-muted">
            <GroupsIcon width={48} height={48} />
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/groups/${group.slug}`} className="line-clamp-2 text-[17px] font-semibold leading-[1.2] hover:underline">
          {group.name}
        </Link>
        <p className="mt-1 text-[13px] text-muted">
          {memberCount(group.members)}
          {busy && ` · ${busy}`}
        </p>
        {friends && (
          <div className="mt-2 flex items-center gap-2">
            <span className="flex">
              {group.friends.slice(0, 3).map((f, i) => (
                <Avatar key={f.id} user={f} size={20} className={i ? "-ml-1.5 ring-2 ring-card" : "ring-2 ring-card"} />
              ))}
            </span>
            <span className="line-clamp-2 text-[13px] leading-4 text-muted">{friends}</span>
          </div>
        )}
        <div className="mt-auto pt-3">
          <JoinButton groupId={group.id} slug={group.slug} membership="none" className="w-full" />
        </div>
      </div>
    </div>
  );
}

export function JoinedCard({ group, now }: { group: JoinedGroup; now: number }) {
  return (
    <div className="rounded-lg bg-card p-4 shadow-card">
      <div className="flex items-center gap-3">
        <Link href={`/groups/${group.slug}`}>
          <GroupThumb cover={group.cover} name={group.name} size={80} />
        </Link>
        <div className="min-w-0">
          <Link href={`/groups/${group.slug}`} className="line-clamp-2 text-[17px] font-semibold leading-[1.2] hover:underline">
            {group.name}
          </Link>
          <p className="mt-1 text-[13px] text-muted">
            {group.visitedAt ? `You last visited ${longAgo(group.visitedAt, now)}` : `You joined ${longAgo(group.joinedAt, now)}`}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Link
          href={`/groups/${group.slug}`}
          className="flex h-9 flex-1 items-center justify-center rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
        >
          View group
        </Link>
        <JoinedMenu groupId={group.id} slug={group.slug} />
      </div>
    </div>
  );
}

export function CardsSkeleton({ count = 6, tall }: { count?: number; tall?: boolean }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`rounded-lg bg-card shadow-card ${tall ? "h-[330px]" : "h-[160px]"}`} />
      ))}
    </div>
  );
}
