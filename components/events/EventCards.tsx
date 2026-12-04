import Image from "next/image";
import Link from "next/link";
import type { EventCard } from "@/lib/events";
import { cardDate, dateBlock } from "./format";
import { EventIcon } from "./icons";
import { RsvpButton } from "./RsvpButton";

export function EventTile({ event, hosting }: { event: EventCard; hosting?: boolean }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-card shadow-card">
      <Link href={`/events/${event.id}`} className="relative block aspect-[1.91/1] bg-btn">
        {event.cover ? (
          <Image src={event.cover} alt="" fill sizes="340px" className="object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-muted">
            <EventIcon name="calendar" width={48} height={48} />
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-[13px] font-semibold text-[#e41e3f]">{cardDate(event.startsAt)}</p>
        <Link href={`/events/${event.id}`} className="line-clamp-2 text-[17px] font-semibold leading-5 hover:underline">
          {event.name}
        </Link>
        {event.location && <p className="truncate text-[15px] text-muted">{event.location}</p>}
        <p className="text-[13px] text-muted">
          {event.interested} interested · {event.going} going
        </p>
        <div className="mt-auto pt-3">
          {hosting ? (
            <Link href={`/events/${event.id}`} className="flex h-9 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
              Manage
            </Link>
          ) : (
            <RsvpButton eventId={event.id} rsvp={event.rsvp} className="w-full" />
          )}
        </div>
      </div>
    </div>
  );
}

export function EventGrid({ events, hostId }: { events: EventCard[]; hostId?: string }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
      {events.map((e) => (
        <EventTile key={e.id} event={e} hosting={e.hostId === hostId} />
      ))}
    </div>
  );
}

export function EventRow({ event, note }: { event: EventCard; note?: string }) {
  const block = dateBlock(event.startsAt);
  return (
    <li>
      <Link href={`/events/${event.id}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
        <span className="relative h-[72px] w-[128px] shrink-0 overflow-hidden rounded-lg bg-btn">
          {event.cover && <Image src={event.cover} alt="" fill sizes="128px" className="object-cover" />}
        </span>
        <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg shadow-[0_0_0_1px_var(--divider)]">
          <span className="text-[11px] font-semibold text-[#e41e3f]">{block.month}</span>
          <span className="text-[17px] font-bold leading-5">{block.day}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-[#e41e3f]">{cardDate(event.startsAt)}</span>
          <span className="block truncate text-[17px] font-semibold">{event.name}</span>
          <span className="block truncate text-[13px] text-muted">
            {[event.location, note].filter(Boolean).join(" · ")}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function EventsSkeleton() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-[320px] rounded-lg bg-card shadow-card" />
      ))}
    </div>
  );
}
