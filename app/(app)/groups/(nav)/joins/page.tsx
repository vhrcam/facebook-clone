import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardsSkeleton, JoinedCard } from "@/components/groups/GroupCards";
import { joinedGroups } from "@/lib/groups";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your groups" };

const grid = "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4";

async function Joined() {
  const me = await currentUser();
  const groups = await joinedGroups(me.id);
  await connection();
  const now = Date.now();
  if (!groups.length)
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-[20px] font-bold text-muted">You haven&apos;t joined any groups yet</p>
        <Link href="/groups/discover" className="mt-4 rounded-md bg-blue px-4 py-2 text-[15px] font-semibold text-white hover:bg-blue-hover">
          Discover groups
        </Link>
      </div>
    );
  const managed = groups.filter((g) => g.role === "admin");
  const others = groups.filter((g) => g.role !== "admin");
  return (
    <div className="space-y-8">
      {managed.length > 0 && (
        <section>
          <h2 className="mb-4 text-[20px] font-bold">Groups you manage</h2>
          <div className={grid}>
            {managed.map((g) => (
              <JoinedCard key={g.id} group={g} now={now} />
            ))}
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section>
          <h2 className="mb-4 text-[20px] font-bold">All groups you&apos;ve joined ({others.length})</h2>
          <div className={grid}>
            {others.map((g) => (
              <JoinedCard key={g.id} group={g} now={now} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function YourGroups() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 md:px-8">
      <Suspense fallback={<CardsSkeleton count={6} />}>
        <Joined />
      </Suspense>
    </div>
  );
}
