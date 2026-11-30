"use client";

import { useState, useTransition } from "react";
import { confirmFriend, deleteFriendRequest } from "@/app/(app)/friends/actions";

export function RequestButtons({ fromId, stacked }: { fromId: string; stacked?: boolean }) {
  const [done, setDone] = useState<"accepted" | "deleted" | null>(null);
  const [pending, start] = useTransition();
  if (done) {
    return (
      <p className={`text-[13px] text-muted ${stacked ? "flex h-[84px] items-center justify-center" : "mt-2"}`}>
        {done === "accepted" ? "Request accepted" : "Request removed"}
      </p>
    );
  }
  const act = (fn: (id: string) => Promise<void>, result: "accepted" | "deleted") =>
    start(async () => {
      await fn(fromId);
      setDone(result);
    });
  return (
    <div className={stacked ? "flex flex-col gap-1.5" : "mt-2 flex gap-2"}>
      <button
        disabled={pending}
        onClick={() => act(confirmFriend, "accepted")}
        className={`h-9 ${stacked ? "w-full" : "flex-1"} rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60`}
      >
        Confirm
      </button>
      <button
        disabled={pending}
        onClick={() => act(deleteFriendRequest, "deleted")}
        className={`h-9 ${stacked ? "w-full" : "flex-1"} rounded-md bg-btn text-[15px] font-semibold text-text hover:bg-press disabled:opacity-60`}
      >
        Delete
      </button>
    </div>
  );
}
