"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useLive } from "@/components/live/LiveProvider";
import { answerCall, declineCall, hangUp, placeCall } from "./actions";
import { CamIcon, HangUpIcon, MicIcon, PhoneIcon } from "./icons";
import { CALL_EVENT, type CallPeer } from "./startCall";

type LiveCall = { type: "call"; event: "ring" | "answer" | "declined" | "ended" | "taken"; callId: string; from?: CallPeer; video?: boolean; sdp?: string };

type State =
  | { phase: "idle" }
  | { phase: "outgoing"; callId: string | null; peer: CallPeer; video: boolean }
  | { phase: "incoming"; callId: string; peer: CallPeer; video: boolean; offer: string }
  | { phase: "active"; callId: string; peer: CallPeer; video: boolean; since: number | null }
  | { phase: "over"; peer: CallPeer; video: boolean; text: string };

const RING_MS = 30_000;

async function gathered(pc: RTCPeerConnection) {
  if (pc.iceGatheringState === "complete") return;
  await new Promise<void>((resolve) => {
    const check = () => pc.iceGatheringState === "complete" && resolve();
    pc.addEventListener("icegatheringstatechange", check);
    setTimeout(resolve, 3000);
  });
}

function useTone(kind: "ring" | "back" | null) {
  useEffect(() => {
    if (!kind) return;
    const ctx = new AudioContext();
    const tone = (freq: number, at: number, length: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + at);
      osc.stop(ctx.currentTime + at + length + 0.05);
    };
    const play = () => {
      if (kind === "ring") [0, 0.2, 0.4, 0.6].forEach((at, i) => tone(i % 2 ? 660 : 880, at, 0.18));
      else [440, 480].forEach((f) => tone(f, 0, 1.6));
    };
    ctx.resume().catch(() => {});
    play();
    const id = setInterval(play, kind === "ring" ? 2000 : 3500);
    return () => {
      clearInterval(id);
      ctx.close().catch(() => {});
    };
  }, [kind]);
}

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return <>{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}</>;
}

function Stream({ stream, muted, className }: { stream: MediaStream; muted?: boolean; className: string }) {
  return (
    <video
      autoPlay
      playsInline
      muted={muted}
      ref={(el) => {
        if (el && el.srcObject !== stream) el.srcObject = stream;
      }}
      className={className}
    />
  );
}

const round = "grid h-14 w-14 place-items-center rounded-full";

export function CallLayer() {
  const [state, setState] = useState<State>({ phase: "idle" });
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const current = useRef<State>(state);
  const pc = useRef<RTCPeerConnection | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actions = useRef<{ start: (peer: CallPeer, video: boolean) => unknown }>({ start: () => {} });

  const now = () => current.current;

  const go = (next: State) => {
    current.current = next;
    setState(next);
  };

  const cleanup = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    pc.current?.close();
    pc.current = null;
    setLocalStream(null);
    setRemoteStream(null);
    setMuted(false);
    setCamOff(false);
  };

  const finish = (peer: CallPeer, video: boolean, text: string) => {
    cleanup();
    const over: State = { phase: "over", peer, video, text };
    go(over);
    setTimeout(() => current.current === over && go({ phase: "idle" }), 2000);
  };

  const connect = async (video: boolean) => {
    const media = await navigator.mediaDevices.getUserMedia({ audio: true, video });
    stream.current = media;
    setLocalStream(media);
    const conn = new RTCPeerConnection({ iceServers: [] });
    media.getTracks().forEach((t) => conn.addTrack(t, media));
    conn.ontrack = (e) => setRemoteStream(e.streams[0] ?? new MediaStream([e.track]));
    conn.onconnectionstatechange = () => {
      const s = current.current;
      if (conn.connectionState === "failed" && pc.current === conn && s.phase === "active") {
        hangUp(s.callId);
        finish(s.peer, s.video, "Call ended");
      }
    };
    pc.current = conn;
    return conn;
  };

  const start = async (peer: CallPeer, video: boolean) => {
    if (current.current.phase !== "idle") return;
    const placing: State = { phase: "outgoing", callId: null, peer, video };
    go(placing);
    try {
      const conn = await connect(video);
      await conn.setLocalDescription(await conn.createOffer());
      await gathered(conn);
      const result = await placeCall(peer.id, video, conn.localDescription?.sdp ?? "");
      if ("error" in result) return finish(peer, video, result.error ?? "Call failed");
      if ("busy" in result) return finish(peer, video, `${peer.name} is on another call`);
      if (now() !== placing) return void hangUp(result.callId);
      go({ phase: "outgoing", callId: result.callId, peer, video });
      timer.current = setTimeout(() => {
        hangUp(result.callId);
        finish(peer, video, "No answer");
      }, RING_MS);
    } catch {
      if (now() === placing) finish(peer, video, "Couldn't use your camera or microphone");
    }
  };

  useEffect(() => {
    actions.current.start = start;
  });

  useEffect(() => {
    const onCall = (e: Event) => {
      const { peer, video } = (e as CustomEvent<{ peer: CallPeer; video: boolean }>).detail;
      actions.current.start(peer, video);
    };
    window.addEventListener(CALL_EVENT, onCall);
    return () => window.removeEventListener(CALL_EVENT, onCall);
  }, []);

  useLive<LiveCall>("call", (e) => {
    const s = current.current;
    if (e.event === "ring") {
      if (s.phase === "idle" && e.from && e.sdp) go({ phase: "incoming", callId: e.callId, peer: e.from, video: !!e.video, offer: e.sdp });
      return;
    }
    if (s.phase === "idle" || s.phase === "over" || s.callId !== e.callId) return;
    if (e.event === "answer" && s.phase === "outgoing" && e.sdp && pc.current) {
      if (timer.current) clearTimeout(timer.current);
      const conn = pc.current;
      conn
        .setRemoteDescription({ type: "answer", sdp: e.sdp })
        .then(() => current.current === s && go({ phase: "active", callId: e.callId, peer: s.peer, video: s.video, since: Date.now() }))
        .catch(() => finish(s.peer, s.video, "Call ended"));
    } else if (e.event === "declined" && s.phase === "outgoing") finish(s.peer, s.video, "Call declined");
    else if (e.event === "ended" && s.phase === "incoming") go({ phase: "idle" });
    else if (e.event === "ended") finish(s.peer, s.video, "Call ended");
    else if (e.event === "taken" && s.phase === "incoming") go({ phase: "idle" });
  });

  const accept = async () => {
    const s = current.current;
    if (s.phase !== "incoming") return;
    const joining: State = { phase: "active", callId: s.callId, peer: s.peer, video: s.video, since: null };
    go(joining);
    try {
      const conn = await connect(s.video);
      await conn.setRemoteDescription({ type: "offer", sdp: s.offer });
      await conn.setLocalDescription(await conn.createAnswer());
      await gathered(conn);
      if (!(await answerCall(s.callId, conn.localDescription?.sdp ?? ""))) return finish(s.peer, s.video, "Call ended");
      if (now() === joining) go({ ...joining, since: Date.now() });
    } catch {
      hangUp(s.callId);
      finish(s.peer, s.video, "Couldn't use your camera or microphone");
    }
  };

  const decline = () => {
    const s = current.current;
    if (s.phase !== "incoming") return;
    go({ phase: "idle" });
    declineCall(s.callId);
  };

  const end = () => {
    const s = current.current;
    if (s.phase !== "outgoing" && s.phase !== "active") return;
    if (s.callId) hangUp(s.callId);
    finish(s.peer, s.video, "Call ended");
  };

  const toggleMic = () => {
    const next = !muted;
    stream.current?.getAudioTracks().forEach((t) => (t.enabled = !next));
    setMuted(next);
  };

  const toggleCam = () => {
    const next = !camOff;
    stream.current?.getVideoTracks().forEach((t) => (t.enabled = !next));
    setCamOff(next);
  };

  useTone(state.phase === "incoming" ? "ring" : state.phase === "outgoing" && state.callId ? "back" : null);

  if (state.phase === "idle") return null;

  if (state.phase === "incoming") {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-overlay p-4">
        <div role="dialog" aria-label={`Incoming call from ${state.peer.name}`} className="animate-pop flex w-full max-w-[360px] flex-col items-center rounded-lg bg-card px-6 pb-6 pt-8 shadow-menu">
          <Avatar user={state.peer} size={96} />
          <p className="mt-4 text-[20px] font-bold">{state.peer.name}</p>
          <p className="text-[15px] text-muted">is calling you · {state.video ? "Video call" : "Audio call"}</p>
          <div className="mt-6 flex gap-12">
            <button type="button" onClick={decline} className="flex flex-col items-center gap-1.5 text-[13px] text-muted">
              <span className={`${round} bg-red text-white`}>
                <HangUpIcon />
              </span>
              Decline
            </button>
            <button type="button" onClick={accept} className="flex flex-col items-center gap-1.5 text-[13px] text-muted">
              <span className={`${round} bg-green text-white`}>{state.video ? <CamIcon /> : <PhoneIcon />}</span>
              Accept
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { peer, video } = state;
  const showRemote = video && state.phase === "active" && remoteStream;
  const status =
    state.phase === "over" ? state.text : state.phase === "outgoing" ? (state.callId ? "Ringing..." : "Calling...") : state.since ? <Elapsed since={state.since} /> : "Connecting...";
  return (
    <div role="dialog" aria-label={`Call with ${peer.name}`} className="fixed inset-0 z-[70] bg-[#18191a] text-white">
      {remoteStream && !showRemote && <Stream stream={remoteStream} className="hidden" />}
      {showRemote && <Stream stream={remoteStream} className="absolute inset-0 h-full w-full object-cover" />}
      {showRemote ? (
        <div className="absolute left-4 top-4 rounded-lg bg-black/40 px-3 py-2">
          <p className="text-[17px] font-semibold">{peer.name}</p>
          <p className="text-[13px] text-white/80">{status}</p>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Avatar user={peer} size={120} />
          <p className="mt-4 text-[24px] font-bold">{peer.name}</p>
          <p className="mt-1 text-[15px] text-white/70">{status}</p>
        </div>
      )}
      {video && localStream && !camOff && state.phase !== "over" && (
        <Stream stream={localStream} muted className="absolute bottom-28 right-4 aspect-video w-[200px] -scale-x-100 rounded-lg object-cover shadow-menu md:w-[260px]" />
      )}
      {state.phase !== "over" && (
        <div className="absolute inset-x-0 bottom-8 flex justify-center gap-4">
          {video && (
            <button type="button" aria-label={camOff ? "Turn on camera" : "Turn off camera"} aria-pressed={camOff} onClick={toggleCam} className={`${round} ${camOff ? "bg-white text-[#18191a]" : "bg-white/20 hover:bg-white/30"}`}>
              <CamIcon off={camOff} />
            </button>
          )}
          <button type="button" aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted} onClick={toggleMic} className={`${round} ${muted ? "bg-white text-[#18191a]" : "bg-white/20 hover:bg-white/30"}`}>
            <MicIcon off={muted} />
          </button>
          <button type="button" aria-label="End call" onClick={end} className={`${round} bg-red hover:brightness-110`}>
            <HangUpIcon />
          </button>
        </div>
      )}
    </div>
  );
}
