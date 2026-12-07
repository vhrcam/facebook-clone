import { Suspense } from "react";
import { DiscoverCard, EmptyCard } from "@/components/pages/PageCards";
import { suggestedPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";

async function Suggested() {
  const me = await currentUser();
  const pages = await suggestedPages(me.id, 48);
  if (!pages.length) return <EmptyCard>You&apos;re following every Page there is.</EmptyCard>;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
      {pages.map((p) => (
        <DiscoverCard key={p.id} page={p} />
      ))}
    </div>
  );
}

export default function DiscoverPages() {
  return (
    <section>
      <h2 className="text-[20px] font-bold">Suggested for you</h2>
      <p className="mb-3 text-[15px] text-muted">Pages you might like</p>
      <Suspense fallback={<div className="h-[300px] rounded-lg bg-card shadow-card" />}>
        <Suggested />
      </Suspense>
    </section>
  );
}
