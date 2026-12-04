"use client";

import { useState, useTransition } from "react";
import { rsvp } from "@/app/(app)/events/actions";
import type { Rsvp } from "@/lib/events";
import { EventIcon } from "./icons";

const base = "flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60";
const off = `${base} bg-btn text-text hover:bg-press`;
const on = `${base} bg-blue-soft text-link hover:brightness-95`;

export function RsvpButton({ eventId, rsvp: initial, className = "" }: { eventId: string; rsvp: Rsvp; className?: string }) {
  const [status, setStatus] = useState(initial);
  const [pending, start] = useTransition();
  const set = (next: Rsvp) => start(async () => setStatus((await rsvp(eventId, next)) ?? null));
  if (status === "going")
    return (
      <button disabled={pending} onClick={() => set(null)} className={`${on} ${className}`}>
        <EventIcon name="check" width={16} height={16} />
        Going
      </button>
    );
  return (
    <button disabled={pending} onClick={() => set(status === "interested" ? null : "interested")} className={`${status ? on : off} ${className}`}>
      <EventIcon name="star" width={16} height={16} />
      Interested
    </button>
  );
}

export function RsvpPair({ eventId, rsvp: initial }: { eventId: string; rsvp: Rsvp }) {
  const [status, setStatus] = useState(initial);
  const [pending, start] = useTransition();
  const set = (next: Rsvp) => start(async () => setStatus((await rsvp(eventId, next)) ?? null));
  return (
    <>
      <button disabled={pending} onClick={() => set(status === "interested" ? null : "interested")} className={status === "interested" ? on : off}>
        <EventIcon name="star" width={16} height={16} />
        Interested
      </button>
      <button disabled={pending} onClick={() => set(status === "going" ? null : "going")} className={status === "going" ? on : off}>
        <EventIcon name="check" width={16} height={16} />
        Going
      </button>
    </>
  );
}
