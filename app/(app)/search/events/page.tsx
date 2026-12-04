import { Suspense } from "react";
import { EventRow } from "@/components/events/EventCards";
import { ResultsSkeleton } from "@/components/search/PeopleResults";
import { searchEvents } from "@/lib/events";
import { currentUser } from "@/lib/session";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  const me = await currentUser();
  const events = q ? await searchEvents(q, me.id) : [];
  if (!events.length)
    return (
      <section className="rounded-lg bg-card p-6 text-center shadow-card">
        <p className="text-[20px] font-bold">We didn&apos;t find any results</p>
        <p className="mt-1 text-[15px] text-muted">Make sure everything is spelled correctly or try different keywords.</p>
      </section>
    );
  return (
    <section className="rounded-lg bg-card p-2 shadow-card">
      <h2 className="px-2 pb-1 pt-2 text-[20px] font-bold">Events</h2>
      <ul>
        {events.map((e) => (
          <EventRow key={e.id} event={e} note={`${e.going} going · ${e.interested} interested`} />
        ))}
      </ul>
    </section>
  );
}

export default function EventSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
