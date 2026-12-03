"use client";

import { useState, useTransition } from "react";
import { answerRelationship } from "@/app/(app)/[username]/relationship-actions";

export function RelationshipButtons({ fromId }: { fromId: string }) {
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <p className="mt-2 text-[13px] text-muted">{done}</p>;
  const answer = (accept: boolean) =>
    start(async () => {
      await answerRelationship(fromId, accept);
      setDone(accept ? "Relationship confirmed" : "Request removed");
    });
  return (
    <div className="mt-2 flex gap-2">
      <button disabled={pending} onClick={() => answer(true)} className="h-9 flex-1 rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
        Confirm
      </button>
      <button disabled={pending} onClick={() => answer(false)} className="h-9 flex-1 rounded-md bg-btn text-[15px] font-semibold text-text hover:bg-press disabled:opacity-60">
        Delete
      </button>
    </div>
  );
}
