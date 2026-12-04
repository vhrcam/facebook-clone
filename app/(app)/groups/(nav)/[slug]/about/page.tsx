import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { AboutCard } from "@/components/groups/AboutCard";
import { loadGroup } from "@/components/groups/load";
import { groupMembers, groupStats } from "@/lib/groups";
import { longAgo } from "@/lib/time";

type Props = { params: Promise<{ slug: string }> };

const card = "rounded-lg bg-card p-4 shadow-card";

function names(list: { name: string }[]) {
  if (list.length <= 2) return list.map((p) => p.name).join(" and ");
  return `${list[0].name}, ${list[1].name} and ${list.length - 2} other${list.length === 3 ? "" : "s"}`;
}

async function About({ params }: Props) {
  const { group, me } = await loadGroup(params);
  const [members, stats] = await Promise.all([group.canSee ? groupMembers(group.id, me.id) : Promise.resolve([]), groupStats(group.id)]);
  const admins = members.filter((m) => m.role === "admin");
  const friends = members.filter((m) => m.friend);
  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <AboutCard group={group} full />
      {group.canSee && (
        <section className={card}>
          <h2 className="text-[17px] font-semibold">
            Members · <span className="text-muted">{group.members.toLocaleString("en-US")}</span>
          </h2>
          <div className="mt-3 flex">
            {[...friends, ...members.filter((m) => !m.friend)].slice(0, 14).map((m, i) => (
              <Link key={m.id} href={`/${m.username}`} title={m.name} className={i ? "-ml-2" : ""}>
                <Avatar user={m} size={36} className="ring-2 ring-card" />
              </Link>
            ))}
          </div>
          {friends.length > 0 && (
            <p className="mt-3 text-[15px]">
              {friends.length === 1 ? `${friends[0].name} is a member.` : `${friends[0].name} and ${friends.length - 1} other friend${friends.length === 2 ? " is" : "s are"} members.`}
            </p>
          )}
          {admins.length > 0 && (
            <p className="mt-1 text-[15px]">
              {names(admins)} {admins.length === 1 ? "is an admin" : "are admins"}.
            </p>
          )}
          <Link href={`/groups/${group.slug}/members`} className="mt-4 flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
            See all
          </Link>
        </section>
      )}
      <section className={card}>
        <h2 className="text-[17px] font-semibold">Activity</h2>
        <ul className="mt-2 space-y-2 text-[15px]">
          <li>{stats.today ? `${stats.today} new post${stats.today === 1 ? "" : "s"} today` : "No new posts today"}</li>
          <li>{stats.month} post{stats.month === 1 ? "" : "s"} in the last month</li>
          <li>
            {group.members.toLocaleString("en-US")} total members
            {stats.newMembers > 0 && <span className="text-muted"> · +{stats.newMembers} in the last week</span>}
          </li>
          <li>Created {longAgo(group.createdAt)}</li>
        </ul>
      </section>
    </div>
  );
}

export default function GroupAbout({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <About params={params} />
    </Suspense>
  );
}
