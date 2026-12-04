"use client";

import { useState, useTransition } from "react";
import { answerGroupRequest } from "@/app/(app)/groups/actions";

export function RequestActions({ groupId, userId }: { groupId: string; userId: string }) {
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <span className="text-[15px] text-muted">{done}</span>;
  const answer = (approve: boolean) =>
    start(async () => {
      const ok = await answerGroupRequest(groupId, userId, approve);
      setDone(!ok ? "Request no longer available" : approve ? "Approved" : "Declined");
    });
  return (
    <div className="flex gap-2">
      <button disabled={pending} onClick={() => answer(true)} className="h-9 rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
        Approve
      </button>
      <button disabled={pending} onClick={() => answer(false)} className="h-9 rounded-md bg-btn px-4 text-[15px] font-semibold hover:bg-press disabled:opacity-60">
        Decline
      </button>
    </div>
  );
}
