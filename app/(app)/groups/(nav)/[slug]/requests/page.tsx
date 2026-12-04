import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { loadGroup } from "@/components/groups/load";
import { MemberRow } from "@/components/groups/MemberRow";
import { RequestActions } from "@/components/groups/RequestActions";
import { Unavailable } from "@/components/shell/Unavailable";
import { joinRequests } from "@/lib/groups";
import { longAgo } from "@/lib/time";

type Props = { params: Promise<{ slug: string }> };

async function Requests({ params }: Props) {
  const { group } = await loadGroup(params);
  if (group.membership !== "admin") return <Unavailable />;
  const requests = await joinRequests(group.id);
  return (
    <section className="mx-auto max-w-[680px] rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[17px] font-semibold">
        Member requests · <span className="text-muted">{requests.length}</span>
      </h2>
      {requests.length ? (
        <ul className="mt-2">
          {requests.map(({ user, at }) => (
            <MemberRow
              key={user.id}
              member={{ ...user, rel: "none" }}
              sub={`Requested ${longAgo(at)}`}
              action={<RequestActions groupId={group.id} userId={user.id} />}
            />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-[17px] font-semibold text-muted">No pending member requests</p>
      )}
    </section>
  );
}

export default function GroupRequests({ params }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Requests params={params} />
    </Suspense>
  );
}
