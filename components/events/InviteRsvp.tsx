"use client";

import { useState, useTransition } from "react";
import { rsvp } from "@/app/(app)/events/actions";

export function InviteRsvp({ eventId }: { eventId: string }) {
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <p className="mt-2 text-[13px] text-muted">{done}</p>;
  const answer = (status: "going" | "interested") =>
    start(async () => {
      const result = await rsvp(eventId, status);
      setDone(!result ? "This event isn't available" : status === "going" ? "You're going" : "You're interested");
    });
  return (
    <div className="mt-2 flex gap-2">
      <button disabled={pending} onClick={() => answer("going")} className="h-9 flex-1 rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
        Going
      </button>
      <button disabled={pending} onClick={() => answer("interested")} className="h-9 flex-1 rounded-md bg-btn text-[15px] font-semibold text-text hover:bg-press disabled:opacity-60">
        Interested
      </button>
    </div>
  );
}
