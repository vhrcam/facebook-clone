import type { Metadata } from "next";
import { Suspense } from "react";
import { CardsSkeleton, DiscoverCard } from "@/components/groups/GroupCards";
import { suggestedGroups, type SuggestedGroup } from "@/lib/groups";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Discover groups" };

function Section({ title, subtitle, groups }: { title: string; subtitle: string; groups: SuggestedGroup[] }) {
  return (
    <section>
      <h2 className="text-[20px] font-bold">{title}</h2>
      <p className="mb-4 text-[15px] text-muted">{subtitle}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
        {groups.map((g) => (
          <DiscoverCard key={g.id} group={g} />
        ))}
      </div>
    </section>
  );
}

async function Sections() {
  const me = await currentUser();
  const all = await suggestedGroups(me.id, 48);
  if (!all.length) return <p className="py-20 text-center text-[17px] font-semibold text-muted">You&apos;ve joined every group there is. Nice.</p>;
  const top = all.slice(0, 8);
  const rest = all.slice(8);
  const friends = rest.filter((g) => g.friendCount > 0);
  const more = rest.filter((g) => !g.friendCount);
  return (
    <div className="space-y-8">
      <Section title="Suggested for you" subtitle="Groups you might be interested in." groups={top} />
      {friends.length > 0 && <Section title="Friends' groups" subtitle="Groups your friends are in." groups={friends} />}
      {more.length > 0 && <Section title="More suggestions" subtitle="Find groups about things you care about." groups={more} />}
    </div>
  );
}

export default function DiscoverGroups() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 md:px-8">
      <Suspense fallback={<CardsSkeleton count={8} tall />}>
        <Sections />
      </Suspense>
    </div>
  );
}
