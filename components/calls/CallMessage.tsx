"use client";

import type { CallInfo } from "@/lib/calls";
import { CamIcon, PhoneIcon } from "./icons";
import { startCall, type CallPeer } from "./startCall";
import { callSummary } from "./summary";

const length = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `${s} sec${s === 1 ? "" : "s"}` : `${Math.round(s / 60)} min${Math.round(s / 60) === 1 ? "" : "s"}`;
};

export function CallMessage({ call, peer, mine }: { call: CallInfo; peer: CallPeer; mine: boolean }) {
  const missed = call.duration == null;
  const first = peer.name.split(" ")[0];
  return (
    <div className="w-[248px] max-w-full rounded-2xl bg-bubble p-3">
      <div className="flex items-center gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${missed ? "bg-red text-white" : "bg-btn text-text"}`}>
          {call.video ? <CamIcon width={20} height={20} /> : <PhoneIcon width={20} height={20} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-5">{callSummary(call, mine, first)}</p>
          <p className="text-[13px] text-muted">{missed ? (call.status === "declined" ? "Declined" : "No answer") : length(call.duration!)}</p>
        </div>
      </div>
      <button type="button" onClick={() => startCall(peer, call.video)} className="mt-2.5 h-8 w-full rounded-md bg-btn text-[13px] font-semibold hover:bg-press">
        {mine ? "Call again" : "Call back"}
      </button>
    </div>
  );
}
