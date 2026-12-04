import Link from "next/link";
import { Suspense } from "react";
import { EventGrid, EventsSkeleton } from "@/components/events/EventCards";
import { discoverEvents, yourEvents } from "@/lib/events";
import { currentUser } from "@/lib/session";

async function Home() {
  const me = await currentUser();
  const [mine, discover] = await Promise.all([yourEvents(me.id), discoverEvents(me.id, 24)]);
  const upcoming = [...mine.hosting, ...mine.going, ...mine.interested]
    .filter((e, i, all) => all.findIndex((x) => x.id === e.id) === i)
    .sort((a, b) => a.startsAt - b.startsAt)
    .slice(0, 4);
  const friends = discover.filter((e) => e.friendsIn > 0);
  const others = discover.filter((e) => !e.friendsIn);
  return (
    <div className="space-y-8">
      {mine.invitations.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[20px] font-bold">Invitations</h2>
            <Link href="/events/yours" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
              See all
            </Link>
          </div>
          <EventGrid events={mine.invitations} />
        </section>
      )}
      {upcoming.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[20px] font-bold">Your upcoming events</h2>
            <Link href="/events/yours" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
              See all
            </Link>
          </div>
          <EventGrid events={upcoming} hostId={me.id} />
        </section>
      )}
      {friends.length > 0 && (
        <section>
          <h2 className="text-[20px] font-bold">Popular with friends</h2>
          <p className="mb-3 text-[15px] text-muted">Events your friends are going to or interested in.</p>
          <EventGrid events={friends} />
        </section>
      )}
      {others.length > 0 && (
        <section>
          <h2 className="mb-3 text-[20px] font-bold">Discover events</h2>
          <EventGrid events={others} />
        </section>
      )}
    </div>
  );
}

export default function EventsHome() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 md:px-8">
      <Suspense fallback={<EventsSkeleton />}>
        <Home />
      </Suspense>
    </div>
  );
}
