import { connection } from "next/server";
import { Suspense } from "react";
import { PageInviteButtons } from "@/components/pages/FollowButton";
import { EmptyCard, PageRow, RowsSkeleton } from "@/components/pages/PageCards";
import { pageInvites } from "@/lib/pages";
import { currentUser } from "@/lib/session";
import { fbAgo } from "@/lib/time";

async function Invites() {
  const me = await currentUser();
  const invites = await pageInvites(me.id);
  await connection();
  if (!invites.length) return <EmptyCard>When friends invite you to follow a Page, you&apos;ll see it here.</EmptyCard>;
  return (
    <div className="space-y-2">
      {invites.map((i) => (
        <PageRow
          key={i.id}
          page={i}
          note={
            <>
              <p className="text-[13px] text-muted">
                Invited by <span className="font-semibold text-text">{i.inviter.name}</span> · {fbAgo(i.at)}
              </p>
              <div className="max-w-[300px]">
                <PageInviteButtons pageId={i.id} />
              </div>
            </>
          }
        />
      ))}
    </div>
  );
}

export default function PageInvites() {
  return (
    <section>
      <h2 className="mb-3 text-[20px] font-bold">Invites</h2>
      <Suspense fallback={<RowsSkeleton />}>
        <Invites />
      </Suspense>
    </section>
  );
}
