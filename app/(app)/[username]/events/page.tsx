import { Suspense } from "react";
import { EventRow } from "@/components/events/EventCards";
import { loadProfile } from "@/components/profile/data";
import { card } from "@/components/profile/IntroCards";
import { EmptySection } from "@/components/profile/Sections";
import { profileEvents } from "@/lib/events";

type Props = { params: Promise<{ username: string }> };

async function Events({ params }: Props) {
  const { viewer, profile } = await loadProfile((await params).username);
  const events = await profileEvents(profile.id, viewer.id);
  if (!events.length) return <EmptySection title="Events" what="upcoming events" />;
  return (
    <section className={`${card} px-2`}>
      <h2 className="px-2 pb-1 text-[20px] font-bold">Events</h2>
      <p className="px-2 pb-2 text-[15px] text-muted">Upcoming events {profile.firstName} is going to</p>
      <ul>
        {events.map((e) => (
          <EventRow key={e.id} event={e} note={`${e.going} going`} />
        ))}
      </ul>
    </section>
  );
}

export default function ProfileEvents({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <Events params={params} />
    </Suspense>
  );
}
