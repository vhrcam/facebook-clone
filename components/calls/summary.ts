import type { CallInfo } from "@/lib/calls";

export function callSummary(call: Pick<CallInfo, "video" | "duration">, mine: boolean, peerFirstName: string) {
  const kind = call.video ? "video chat" : "audio call";
  if (call.duration != null) return call.video ? "Video chat" : "Audio call";
  return mine ? `${peerFirstName} missed your ${kind}` : `Missed ${kind}`;
}
