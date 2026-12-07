import { Suspense } from "react";
import { FollowButton } from "@/components/pages/FollowButton";
import { EmptyCard, PageRow, RowsSkeleton } from "@/components/pages/PageCards";
import { followedPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";

async function Following() {
  const me = await currentUser();
  const pages = await followedPages(me.id);
  if (!pages.length) return <EmptyCard>Pages you follow will show up here.</EmptyCard>;
  return (
    <div className="space-y-2">
      {pages.map((p) => (
        <PageRow key={p.id} page={p} action={<FollowButton pageId={p.id} following className="shrink-0" />} />
      ))}
    </div>
  );
}

export default function FollowingPages() {
  return (
    <section>
      <h2 className="mb-3 text-[20px] font-bold">Pages you follow</h2>
      <Suspense fallback={<RowsSkeleton />}>
        <Following />
      </Suspense>
    </section>
  );
}
