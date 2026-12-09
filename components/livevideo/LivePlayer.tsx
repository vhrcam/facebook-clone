"use client";

import { useEffect, useRef, useState } from "react";
import { gathered } from "@/components/calls/rtc";
import { useLive } from "@/components/live/LiveProvider";
import type { LiveInfo } from "@/lib/livevideo";
import { watchLive } from "./actions";
import { DarkPill, EyeIcon, LivePill } from "./Pills";

type Broadcast = { type: "broadcast"; event: "join" | "answer" | "leave" | "count" | "ended"; liveId: string; peerId?: string; sdp?: string; viewers?: number };

const CONNECT_MS = 20_000;

function Speaker({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M11 4.5 6.5 8H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.5l4.5 3.5a.6.6 0 0 0 1-.5v-14a.6.6 0 0 0-1-.5z" />
      {muted ? (
        <path d="m15.3 9.3 1.4-1.4 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1-1.4 1.4-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1z" />
      ) : (
        <path d="M15.5 8.5a4.5 4.5 0 0 1 0 7l-1.2-1.6a2.5 2.5 0 0 0 0-3.8zm2.4-3.2a8.5 8.5 0 0 1 0 13.4l-1.2-1.6a6.5 6.5 0 0 0 0-10.2z" />
      )}
    </svg>
  );
}

export function LivePlayer({ live }: { live: LiveInfo }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const conn = useRef<{ pc: RTCPeerConnection; peerId: string } | null>(null);
  const [visible, setVisible] = useState(false);
  const [ended, setEnded] = useState(live.status !== "live");
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [viewers, setViewers] = useState(live.viewers);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || ended) return;
    const peerId = crypto.randomUUID();
    const pc = new RTCPeerConnection({ iceServers: [] });
    let closed = false;
    conn.current = { pc, peerId };
    pc.addTransceiver("video", { direction: "recvonly" });
    pc.addTransceiver("audio", { direction: "recvonly" });
    pc.ontrack = (e) => {
      if (video.current) video.current.srcObject = e.streams[0] ?? new MediaStream([e.track]);
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") setPlaying(true);
      if (pc.connectionState === "failed") setFailed(true);
    };
    const timer = setTimeout(() => {
      if (!closed && pc.connectionState !== "connected") setFailed(true);
    }, CONNECT_MS);
    const leave = () => fetch(`/api/livevideo/${live.id}/leave`, { method: "POST", keepalive: true, body: peerId });
    window.addEventListener("pagehide", leave);
    (async () => {
      await pc.setLocalDescription(await pc.createOffer());
      await gathered(pc);
      if (closed) return;
      const result = await watchLive(live.id, peerId, pc.localDescription?.sdp ?? "");
      if (closed) return;
      if ("ended" in result) setEnded(true);
      else if ("error" in result) setFailed(true);
    })().catch(() => {
      if (!closed) setFailed(true);
    });
    return () => {
      closed = true;
      clearTimeout(timer);
      window.removeEventListener("pagehide", leave);
      conn.current = null;
      pc.close();
      leave();
    };
  }, [visible, ended, attempt, live.id]);

  useLive<Broadcast>("broadcast", (e) => {
    if (e.liveId !== live.id) return;
    const c = conn.current;
    if (e.event === "answer" && c && e.peerId === c.peerId && e.sdp && c.pc.signalingState === "have-local-offer") {
      c.pc.setRemoteDescription({ type: "answer", sdp: e.sdp }).catch(() => setFailed(true));
    }
    if (e.event === "count") setViewers(e.viewers ?? 0);
    if (e.event === "ended") setEnded(true);
  });

  const overlay = "absolute inset-0 grid place-items-center p-6 text-center text-white";

  return (
    <div ref={box} className="relative aspect-video w-full overflow-hidden bg-black">
      <video
        ref={video}
        autoPlay
        playsInline
        muted={muted}
        onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
        className={`h-full w-full object-contain ${ended || failed ? "invisible" : ""}`}
      />
      {!ended && (
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <LivePill />
          <DarkPill>
            <EyeIcon width={14} height={14} />
            {viewers}
          </DarkPill>
        </div>
      )}
      {!ended && !failed && playing && (
        <button
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Unmute" : "Mute"}
          className="absolute bottom-3 left-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white hover:bg-black/75"
        >
          <Speaker muted={muted} />
        </button>
      )}
      {!ended && !failed && !playing && visible && (
        <div className={overlay}>
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" aria-label="Loading" />
        </div>
      )}
      {ended && (
        <div className={overlay}>
          <p className="text-[17px] font-semibold">This live video has ended.</p>
        </div>
      )}
      {failed && !ended && (
        <div className={overlay}>
          <div>
            <p className="text-[17px] font-semibold">Can&apos;t connect to this live video</p>
            <button
              onClick={() => {
                setFailed(false);
                setPlaying(false);
                setAttempt((n) => n + 1);
              }}
              className="mt-3 h-9 rounded-md bg-white px-4 text-[15px] font-semibold text-black hover:bg-white/90"
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
