import Link from "next/link";
import { Suspense } from "react";
import { memberCount } from "@/components/groups/format";
import { GroupThumb } from "@/components/groups/GroupsNav";
import { JoinButton } from "@/components/groups/JoinButton";
import { loadProfile } from "@/components/profile/data";
import { card } from "@/components/profile/IntroCards";
import { EmptySection } from "@/components/profile/Sections";
import { profileGroups } from "@/lib/groups";

type Props = { params: Promise<{ username: string }> };

async function Groups({ params }: Props) {
  const { viewer, profile } = await loadProfile((await params).username);
  const groups = await profileGroups(profile.id, viewer.id);
  if (!groups.length) return <EmptySection title="Groups" what="groups" />;
  return (
    <section className={card}>
      <h2 className="mb-3 text-[20px] font-bold">Groups</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {groups.map((g) => (
          <li key={g.id} className="flex items-center gap-3 rounded-lg border border-line p-3">
            <Link href={`/groups/${g.slug}`}>
              <GroupThumb cover={g.cover} name={g.name} size={80} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/groups/${g.slug}`} className="line-clamp-2 text-[17px] font-semibold leading-5 hover:underline">
                {g.name}
              </Link>
              <p className="text-[13px] text-muted">
                {g.privacy === "private" ? "Private" : "Public"} · {memberCount(g.members)}
              </p>
              <JoinButton groupId={g.id} slug={g.slug} membership={g.membership} className="mt-2" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ProfileGroups({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <Groups params={params} />
    </Suspense>
  );
}
