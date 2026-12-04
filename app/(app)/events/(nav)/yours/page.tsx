import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EventRow, EventsSkeleton } from "@/components/events/EventCards";
import { yourEvents, type EventCard } from "@/lib/events";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your events" };

function Section({ title, events, note, empty }: { title: string; events: EventCard[]; note?: (e: EventCard) => string; empty?: string }) {
  if (!events.length && !empty) return null;
  return (
    <section className="rounded-lg bg-card p-2 shadow-card">
      <h2 className="px-2 pb-1 pt-2 text-[20px] font-bold">{title}</h2>
      {events.length ? (
        <ul>
          {events.map((e) => (
            <EventRow key={e.id} event={e} note={note?.(e)} />
          ))}
        </ul>
      ) : (
        <p className="px-2 pb-3 text-[15px] text-muted">{empty}</p>
      )}
    </section>
  );
}

async function Yours() {
  const me = await currentUser();
  const mine = await yourEvents(me.id);
  const counts = (e: EventCard) => `${e.going} going · ${e.interested} interested`;
  return (
    <div className="space-y-4">
      <Section title="Invitations" events={mine.invitations} note={() => "You're invited"} />
      <Section title="Going" events={mine.going.filter((e) => e.hostId !== me.id)} note={counts} empty="Events you're going to will show up here." />
      <Section title="Interested" events={mine.interested} note={counts} />
      <Section title="Hosting" events={mine.hosting} note={counts} empty="You're not hosting any upcoming events." />
      <Section title="Past events" events={mine.past} note={(e) => (e.hostId === me.id ? "You hosted" : e.rsvp === "going" ? "You went" : e.rsvp === "interested" ? "You were interested" : "You were invited")} />
    </div>
  );
}

export default function YourEvents() {
  return (
    <div className="mx-auto max-w-[780px] px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-[24px] font-bold">Your events</h1>
        <Link href="/events/create" className="flex h-9 items-center rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover">
          Create new event
        </Link>
      </div>
      <Suspense fallback={<EventsSkeleton />}>
        <Yours />
      </Suspense>
    </div>
  );
}
