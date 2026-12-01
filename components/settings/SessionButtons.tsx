"use client";

import { useTransition } from "react";
import { logOutOtherSessions, logOutSession } from "@/app/(app)/settings/actions";

export function SessionButtons({ id, all }: { id?: string; all?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => start(() => (all ? logOutOtherSessions() : logOutSession(id!)))}
      className={`h-9 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60 ${all ? "w-full bg-btn text-text hover:bg-press" : "bg-btn text-text hover:bg-press"}`}
    >
      {all ? "Log out of all other sessions" : "Log out"}
    </button>
  );
}
