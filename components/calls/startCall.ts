export type CallPeer = { id: string; name: string; username: string; avatar: string | null };

export const CALL_EVENT = "fb:call";

export function startCall(peer: CallPeer, video: boolean) {
  window.dispatchEvent(new CustomEvent(CALL_EVENT, { detail: { peer, video } }));
}
