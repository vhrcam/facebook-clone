import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { EventActions } from "@/components/events/EventActions";
import { duration, fullDate, privacyText } from "@/components/events/format";
import { EventIcon } from "@/components/events/icons";
import { ClockIcon, GlobeIcon, LockIcon, PinIcon } from "@/components/icons";
import { Unavailable } from "@/components/shell/Unavailable";
import { eventName, getEvent, guests, hostedCount } from "@/lib/events";
import { currentUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await eventName((await params).id)) ?? "Events" };
}

const card = "rounded-lg bg-card p-4 shadow-card";

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-1.5 text-[15px]">
      <span className="mt-0.5 shrink-0 text-icon">{icon}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

async function EventPage({ params }: Props) {
  const { id } = await params;
  const me = await currentUser();
  const event = await getEvent(id, me.id);
  if (!event) return <Unavailable />;
  const [people, past] = await Promise.all([guests(event.id, me.id), hostedCount(event.host.id)]);
  const isPast = event.past;
  const privacy = privacyText(event.privacy, event.host.firstName);
  const length = duration(event.startsAt, event.endsAt);
  const friendsGoing = people.going.filter((p) => p.friend);
  return (
    <div className="min-h-[calc(100vh-56px)]">
      <div className="bg-card shadow-card">
        <div className="mx-auto max-w-[1100px]">
          <div className="relative aspect-[1100/420] w-full overflow-hidden rounded-b-lg bg-btn">
            {event.cover ? (
              <Image src={event.cover} alt="" fill sizes="1100px" priority className="object-cover" />
            ) : (
              <span className="grid h-full place-items-center text-muted">
                <EventIcon name="calendar" width={96} height={96} />
              </span>
            )}
          </div>
          <div className="px-4 pb-3 pt-4">
            {isPast && <p className="mb-1 text-[13px] font-semibold uppercase text-muted">This event has ended</p>}
            <p className="text-[15px] font-semibold uppercase text-[#e41e3f]">{fullDate(event.startsAt, event.endsAt)}</p>
            <h1 className="mt-1 text-[28px] font-bold leading-tight">{event.name}</h1>
            {event.location && <p className="mt-1 text-[17px] text-muted">{event.location}</p>}
            {event.invitedBy && !event.rsvp && (
              <p className="mt-3 rounded-lg bg-blue-wash px-3 py-2 text-[15px]">
                <Link href={`/${event.invitedBy.username}`} className="font-semibold hover:underline">
                  {event.invitedBy.name}
                </Link>{" "}
                invited you.
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3">
              <nav className="flex">
                <span className="relative px-4 py-2 text-[15px] font-semibold text-link">
                  About
                  <span className="absolute inset-x-0 -bottom-3 h-[3px] rounded-t-sm bg-blue" />
                </span>
              </nav>
              <EventActions id={event.id} name={event.name} rsvp={event.rsvp} host={event.host.id === me.id} past={isPast} />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-[1100px] gap-4 px-4 py-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <section className={card}>
            <h2 className="mb-2 text-[20px] font-bold">Details</h2>
            <Row icon={<EventIcon name="people" />}>
              {event.going + event.interested} {event.going + event.interested === 1 ? "person" : "people"} responded
            </Row>
            <Row icon={<Avatar user={event.host} size={20} />}>
              Event by{" "}
              <Link href={`/${event.host.username}`} className="font-semibold hover:underline">
                {event.host.name}
              </Link>
            </Row>
            {event.location && <Row icon={<PinIcon width={20} height={20} />}>{event.location}</Row>}
            {length && <Row icon={<ClockIcon width={20} height={20} />}>Duration: {length}</Row>}
            <Row icon={event.privacy === "public" ? <GlobeIcon width={20} height={20} /> : <LockIcon width={20} height={20} />}>
              {privacy.title} · <span className="text-muted">{privacy.text}</span>
            </Row>
            {event.description && <p className="mt-3 whitespace-pre-line text-[15px]">{event.description}</p>}
          </section>
          <section className={card}>
            <h2 className="text-[20px] font-bold">Guests</h2>
            <div className="mt-3 grid grid-cols-2 text-center">
              <div>
                <p className="text-[20px] font-bold">{event.going}</p>
                <p className="text-[15px] text-muted">Going</p>
              </div>
              <div>
                <p className="text-[20px] font-bold">{event.interested}</p>
                <p className="text-[15px] text-muted">Interested</p>
              </div>
            </div>
            {people.going.length > 0 && (
              <div className="mt-4 border-t border-divider pt-3">
                <div className="flex flex-wrap">
                  {people.going.slice(0, 16).map((p, i) => (
                    <Link key={p.id} href={`/${p.username}`} title={p.name} className={i ? "-ml-2" : ""}>
                      <Avatar user={p} size={36} className="ring-2 ring-card" />
                    </Link>
                  ))}
                </div>
                {friendsGoing.length > 0 && (
                  <p className="mt-2 text-[15px] text-muted">
                    {friendsGoing[0].name}
                    {friendsGoing.length > 1 ? ` and ${friendsGoing.length - 1} other friend${friendsGoing.length === 2 ? "" : "s"}` : ""} going
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
        <aside>
          <section className={`${card} lg:sticky lg:top-[72px]`}>
            <h2 className="text-[20px] font-bold">Meet your host</h2>
            <div className="mt-4 flex flex-col items-center text-center">
              <Link href={`/${event.host.username}`}>
                <Avatar user={event.host} size={96} />
              </Link>
              <Link href={`/${event.host.username}`} className="mt-2 text-[17px] font-semibold hover:underline">
                {event.host.name}
              </Link>
              <p className="text-[13px] text-muted">
                Host{past ? ` · ${past} past event${past === 1 ? "" : "s"}` : ""}
              </p>
              <Link href={`/${event.host.username}`} className="mt-3 flex h-9 w-full items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
                View profile
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function Event({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-[420px] bg-card" />}>
      <EventPage params={params} />
    </Suspense>
  );
}
