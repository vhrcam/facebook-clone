"use client";

import type { CallInfo } from "@/lib/calls";
import { CamIcon, PhoneIcon } from "./icons";
import { startCall, type CallPeer } from "./startCall";

const length = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `${s} sec${s === 1 ? "" : "s"}` : `${Math.round(s / 60)} min${Math.round(s / 60) === 1 ? "" : "s"}`;
};

export function callSummary(call: CallInfo, mine: boolean, peerFirstName: string) {
  const kind = call.video ? "video chat" : "audio call";
  if (call.duration != null) return call.video ? "Video chat" : "Audio call";
  return mine ? `${peerFirstName} missed your ${kind}` : `Missed ${kind}`;
}

export function CallMessage({ call, peer, mine }: { call: CallInfo; peer: CallPeer; mine: boolean }) {
  const missed = call.duration == null;
  const first = peer.name.split(" ")[0];
  return (
    <div className="flex w-[240px] max-w-full items-center gap-3 rounded-2xl bg-bubble px-3 py-2.5">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${missed ? "bg-red text-white" : "bg-btn text-text"}`}>
        {call.video ? <CamIcon width={20} height={20} /> : <PhoneIcon width={20} height={20} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{callSummary(call, mine, first)}</p>
        <p className="text-[13px] text-muted">{missed ? (call.status === "declined" ? "Declined" : "No answer") : length(call.duration!)}</p>
      </div>
      <button type="button" onClick={() => startCall(peer, call.video)} className="h-8 shrink-0 rounded-md bg-btn px-2.5 text-[13px] font-semibold hover:bg-press">
        {mine ? "Call again" : "Call back"}
      </button>
    </div>
  );
}
