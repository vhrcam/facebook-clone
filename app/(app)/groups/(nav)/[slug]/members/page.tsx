import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { PrivateNotice } from "@/components/groups/AboutCard";
import { loadGroup } from "@/components/groups/load";
import { MemberRow } from "@/components/groups/MemberRow";
import { groupMembers, type Member } from "@/lib/groups";
import { longAgo } from "@/lib/time";

type Props = { params: Promise<{ slug: string }> };

function Section({ title, count, people, sub }: { title: string; count?: number; people: Member[]; sub: (m: Member) => string }) {
  if (!people.length) return null;
  return (
    <section className="border-t border-divider pt-4">
      <h3 className="text-[17px] font-semibold">
        {title}
        {count !== undefined && <span className="text-muted"> · {count}</span>}
      </h3>
      <ul className="mt-1">
        {people.map((m) => (
          <MemberRow key={m.id} member={m} sub={sub(m)} />
        ))}
      </ul>
    </section>
  );
}

async function Members({ params }: Props) {
  const { group, me } = await loadGroup(params);
  if (!group.canSee) return <PrivateNotice />;
  const members = await groupMembers(group.id, me.id);
  const admins = members.filter((m) => m.role === "admin");
  const friends = members.filter((m) => m.friend && m.role !== "admin");
  const shown = new Set([...admins, ...friends].map((m) => m.id));
  const recent = members.filter((m) => !shown.has(m.id) && m.recent).slice(0, 10);
  recent.forEach((m) => shown.add(m.id));
  const others = members.filter((m) => !shown.has(m.id));
  const joined = (m: Member) => `Joined ${longAgo(m.joinedAt)}`;
  return (
    <div className="mx-auto max-w-[680px] space-y-4 rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[17px] font-semibold">
        Members · <span className="text-muted">{members.length.toLocaleString("en-US")}</span>
      </h2>
      <p className="-mt-2 text-[15px] text-muted">New people and Pages who join this group will appear here.</p>
      <Section title="Admins & moderators" count={admins.length} people={admins} sub={(m) => (m.id === me.id ? "You're an admin" : "Admin")} />
      <Section title="Friends" count={friends.length} people={friends} sub={joined} />
      <Section title="New to the group" people={recent} sub={joined} />
      <Section title="Other members" count={others.length} people={others} sub={joined} />
    </div>
  );
}

export default function GroupMembers({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Members params={params} />
    </Suspense>
  );
}
