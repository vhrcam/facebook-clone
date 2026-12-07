"use server";

import * as calls from "@/lib/calls";
import { currentUser } from "@/lib/session";

export async function placeCall(userId: string, video: boolean, offer: string) {
  const me = await currentUser();
  return calls.startCall(me.id, userId, video, offer.slice(0, 20_000));
}

export async function answerCall(callId: string, answer: string) {
  const me = await currentUser();
  return calls.answerCall(me.id, callId, answer.slice(0, 20_000));
}

export async function declineCall(callId: string) {
  const me = await currentUser();
  await calls.declineCall(me.id, callId);
}

export async function hangUp(callId: string) {
  const me = await currentUser();
  await calls.endCall(me.id, callId);
}
