import Link from "next/link";
import { Suspense } from "react";
import { FlagIcon } from "@/components/pages/icons";
import { DiscoverCard, PageRow, RowsSkeleton } from "@/components/pages/PageCards";
import { ownedPages, suggestedPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";

async function Yours() {
  const me = await currentUser();
  const [owned, suggested] = await Promise.all([ownedPages(me.id), suggestedPages(me.id, 6)]);
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-[20px] font-bold">Your Pages</h2>
        {owned.length ? (
          <div className="space-y-2">
            {owned.map((p) => (
              <PageRow
                key={p.id}
                page={p}
                action={
                  <Link href={`/p/${p.slug}`} className="flex h-9 shrink-0 items-center rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
                    View Page
                  </Link>
                }
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-lg bg-card px-6 py-10 text-center shadow-card">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-blue-soft text-link">
              <FlagIcon width={32} height={32} />
            </span>
            <h3 className="mt-4 text-[20px] font-bold">Create a Page</h3>
            <p className="mt-1 max-w-[420px] text-[15px] text-muted">Connect with customers, fans and your community. Share what you do and keep your followers up to date.</p>
            <Link href="/pages/create" className="mt-4 flex h-9 items-center rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover">
              Create new Page
            </Link>
          </div>
        )}
      </section>
      {suggested.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[20px] font-bold">Discover Pages</h2>
            <Link href="/pages/discover" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
            {suggested.map((p) => (
              <DiscoverCard key={p.id} page={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function YourPages() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <Yours />
    </Suspense>
  );
}
