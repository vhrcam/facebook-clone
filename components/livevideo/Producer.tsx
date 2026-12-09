"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { gathered } from "@/components/calls/rtc";
import { AudienceFriendsIcon, CameraIcon, GlobeIcon, LockIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import { BRAND } from "@/lib/brand";
import { sendAnswer, startLive, stopLive } from "./actions";
import { LiveComments } from "./LiveComments";
import { clock, DarkPill, EyeIcon, LivePill } from "./Pills";

type Me = { name: string; username: string; avatar: string | null; defaultAudience: string };
type Phase = "starting" | "blocked" | "ready" | "going" | "live" | "ended";
type Save = "saving" | "saved" | "failed" | null;
type Session = { liveId: string; postId: string; startedAt: number };
type Broadcast = { type: "broadcast"; event: "join" | "answer" | "leave" | "count" | "ended"; liveId: string; peerId?: string; viewerId?: string; sdp?: string; viewers?: number };

const AUDIENCES = [
  ["public", "Public", `Anyone on or off ${BRAND}`, GlobeIcon],
  ["friends", "Friends", `Your friends on ${BRAND}`, AudienceFriendsIcon],
  ["only_me", "Only me", "Only you can see it", LockIcon],
] as const;

const RECORD_TYPES = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];

const heading = "mb-2 mt-5 text-[17px] font-semibold";
const center = "absolute inset-0 grid place-items-center p-6 text-center text-white";

export function Producer({ me }: { me: Me }) {
  const preview = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const peers = useRef(new Map<string, RTCPeerConnection>());
  const recorder = useRef<MediaRecorder | null>(null);
  const recording = useRef<Blob[]>([]);
  const replay = useRef<Blob | null>(null);
  const ending = useRef(false);
  const [save, setSave] = useState<Save>(null);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>("starting");
  const [session, setSession] = useState<Session | null>(null);
  const [text, setText] = useState("");
  const [audience, setAudience] = useState(me.defaultAudience);
  const [viewers, setViewers] = useState(0);
  const [peak, setPeak] = useState(0);
  const [now, setNow] = useState(0);
  const [error, setError] = useState("");
  const locked = phase === "going" || phase === "live" || phase === "ended";

  useEffect(() => {
    let media: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { width: 1280, height: 720 }, audio: true })
      .then((m) => {
        if (cancelled) return m.getTracks().forEach((t) => t.stop());
        media = m;
        stream.current = m;
        if (preview.current) preview.current.srcObject = m;
        setPhase("ready");
      })
      .catch(() => {
        if (!cancelled) setPhase("blocked");
      });
    return () => {
      cancelled = true;
      media?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt]);

  useEffect(() => {
    const map = peers.current;
    return () => map.forEach((pc) => pc.close());
  }, []);

  useEffect(() => {
    if (phase !== "live") return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [phase]);

  useEffect(() => {
    if (!session || phase !== "live") return;
    const end = () => fetch(`/api/livevideo/${session.liveId}/end`, { method: "POST", keepalive: true });
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", end);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", end);
      end();
    };
  }, [session, phase]);

  useEffect(() => {
    if (save !== "saving") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const connect = async (liveId: string, peerId: string, viewerId: string, sdp: string) => {
    const media = stream.current;
    if (!media) return;
    peers.current.get(peerId)?.close();
    const pc = new RTCPeerConnection({ iceServers: [] });
    peers.current.set(peerId, pc);
    try {
      await pc.setRemoteDescription({ type: "offer", sdp });
      media.getTracks().forEach((t) => pc.addTrack(t, media));
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      await sendAnswer(liveId, peerId, viewerId, pc.localDescription?.sdp ?? "");
    } catch {
      pc.close();
      peers.current.delete(peerId);
    }
  };

  const record = () => {
    const media = stream.current;
    const type = RECORD_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    if (!media || !type) return;
    recording.current = [];
    const rec = new MediaRecorder(media, { mimeType: type, videoBitsPerSecond: 1_000_000, audioBitsPerSecond: 64_000 });
    rec.ondataavailable = (e) => {
      if (e.data.size) recording.current.push(e.data);
    };
    rec.start(1000);
    recorder.current = rec;
  };

  const stopRecording = () =>
    new Promise<Blob | null>((resolve) => {
      const rec = recorder.current;
      recorder.current = null;
      if (!rec) return resolve(null);
      const done = () => resolve(recording.current.length ? new Blob(recording.current, { type: rec.mimeType }) : null);
      if (rec.state === "inactive") return done();
      rec.onstop = done;
      rec.stop();
    });

  const upload = async (liveId: string) => {
    const blob = replay.current;
    if (!blob) return;
    setSave("saving");
    setError("");
    const res = await fetch(`/api/livevideo/${liveId}/replay`, { method: "POST", headers: { "content-type": blob.type }, body: blob }).catch(() => null);
    if (res?.ok) {
      replay.current = null;
      setSave("saved");
      return;
    }
    const body = await res?.json().catch(() => null);
    setError(body?.error ?? "We couldn't save your video. Check your connection and try again.");
    setSave("failed");
  };

  const finish = async () => {
    if (!session || ending.current) return;
    ending.current = true;
    setNow(Date.now());
    setPhase("ended");
    replay.current = await stopRecording();
    peers.current.forEach((pc) => pc.close());
    peers.current.clear();
    stream.current?.getTracks().forEach((t) => t.stop());
    await stopLive(session.liveId);
    await upload(session.liveId);
  };

  useLive<Broadcast>("broadcast", (e) => {
    if (!session || e.liveId !== session.liveId || phase !== "live") return;
    if (e.event === "join" && e.peerId && e.viewerId && e.sdp) connect(e.liveId, e.peerId, e.viewerId, e.sdp);
    if (e.event === "leave" && e.peerId) {
      peers.current.get(e.peerId)?.close();
      peers.current.delete(e.peerId);
    }
    if (e.event === "count") {
      setViewers(e.viewers ?? 0);
      setPeak((p) => Math.max(p, e.viewers ?? 0));
    }
    if (e.event === "ended") finish();
  });

  const begin = async () => {
    setPhase("going");
    setError("");
    const result = await startLive(text, audience);
    if ("error" in result) {
      setError(result.error);
      setPhase("ready");
      return;
    }
    const startedAt = Date.now();
    setSession({ ...result, startedAt });
    setNow(startedAt);
    setPhase("live");
    record();
  };

  const elapsed = session ? clock(now - session.startedAt) : "0:00";

  return (
    <div className="flex min-h-page flex-col lg:flex-row">
      <aside className="order-2 flex flex-col bg-card lg:order-1 lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:w-[360px] lg:shrink-0 lg:shadow-[1px_0_2px_var(--shadow)]">
        <div className="thin-scrollbar flex-1 overflow-y-auto px-4 pb-4 pt-3">
          <p className="text-[13px] text-muted">Live video</p>
          <h1 className="text-[24px] font-bold">{phase === "live" ? "You're live" : phase === "ended" ? "Live video ended" : "Go live"}</h1>

          <h2 className={heading}>Post to</h2>
          <div className="flex items-center gap-3">
            <Avatar user={me} size={40} />
            <div>
              <p className="text-[15px] font-semibold">{me.name}</p>
              <p className="text-[13px] text-muted">Your profile</p>
            </div>
          </div>

          <h2 className={heading}>Video source</h2>
          <div className="flex items-center gap-3 rounded-lg bg-blue-soft p-3 ring-1 ring-blue">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue text-white">
              <CameraIcon width={20} height={20} />
            </span>
            <div>
              <p className="text-[15px] font-semibold">Webcam</p>
              <p className="text-[13px] text-muted">Use your computer&apos;s camera and microphone</p>
            </div>
          </div>

          <h2 className={heading}>Post details</h2>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={locked}
            rows={4}
            maxLength={5000}
            placeholder="Say something about this live video..."
            aria-label="Description"
            className="w-full resize-none rounded-lg border border-divider bg-card p-3 text-[15px] outline-none placeholder:text-muted focus:border-blue disabled:opacity-60"
          />

          <h2 className={heading}>Who can see this?</h2>
          {AUDIENCES.map(([key, label, sub, Icon]) => (
            <label key={key} className={`flex items-center gap-3 rounded-lg p-2 ${locked ? "opacity-60" : "cursor-pointer hover:bg-hover"}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-btn">
                <Icon width={18} height={18} />
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-semibold">{label}</span>
                <span className="block text-[13px] text-muted">{sub}</span>
              </span>
              <input type="radio" name="audience" checked={audience === key} disabled={locked} onChange={() => setAudience(key)} className="h-5 w-5 accent-blue" />
            </label>
          ))}
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-[#e41e3f]">{error}</p>}
          {phase === "live" ? (
            <button onClick={finish} className="h-9 w-full rounded-md bg-[#e41e3f] text-[15px] font-semibold text-white hover:brightness-95">
              End live video
            </button>
          ) : phase === "ended" && session && save !== "saving" ? (
            <Link
              href={`/${me.username}/posts/${session.postId}`}
              className="flex h-9 w-full items-center justify-center rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover"
            >
              View post
            </Link>
          ) : (
            <button
              onClick={begin}
              disabled={phase !== "ready"}
              className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-btn disabled:text-muted"
            >
              {phase === "going" ? "Going live..." : phase === "ended" ? "Saving your video..." : "Go live"}
            </button>
          )}
        </div>
      </aside>

      <main className="order-1 flex min-w-0 flex-1 flex-col gap-4 p-4 lg:order-2 xl:flex-row">
        <section className="min-w-0 flex-1 self-start rounded-lg bg-card p-4 shadow-card xl:w-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold">{phase === "live" ? "Live" : phase === "ended" ? "Summary" : "Preview"}</h2>
            {phase === "live" && (
              <span className="text-[15px] text-muted">
                {viewers} {viewers === 1 ? "viewer" : "viewers"}
              </span>
            )}
          </div>
          <div className="relative mt-3 aspect-video overflow-hidden rounded-lg bg-black">
            <video ref={preview} autoPlay muted playsInline className={`h-full w-full object-contain ${phase === "ended" || phase === "blocked" ? "invisible" : ""}`} />
            {phase === "live" && (
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                <LivePill />
                <DarkPill>{elapsed}</DarkPill>
                <DarkPill>
                  <EyeIcon width={14} height={14} />
                  {viewers}
                </DarkPill>
              </div>
            )}
            {phase === "starting" && (
              <div className={center}>
                <div>
                  <CameraIcon width={36} height={36} className="mx-auto" />
                  <p className="mt-2 text-[17px] font-semibold">Allow access to your camera and microphone</p>
                  <p className="mt-1 text-[15px] text-white/70">Your browser will ask before {BRAND} can use them.</p>
                </div>
              </div>
            )}
            {phase === "blocked" && (
              <div className={center}>
                <div>
                  <p className="text-[17px] font-semibold">Your camera or microphone is blocked</p>
                  <p className="mt-1 text-[15px] text-white/70">Allow access in your browser&apos;s address bar, then try again.</p>
                  <button onClick={() => setAttempt((n) => n + 1)} className="mt-3 h-9 rounded-md bg-white px-4 text-[15px] font-semibold text-black hover:bg-white/90">
                    Try again
                  </button>
                </div>
              </div>
            )}
            {phase === "ended" && (
              <div className={center}>
                <div>
                  <p className="text-[20px] font-bold">Your live video has ended</p>
                  <div className="mt-3 flex justify-center gap-8">
                    <div>
                      <p className="text-[24px] font-bold">{elapsed}</p>
                      <p className="text-[13px] text-white/70">Duration</p>
                    </div>
                    <div>
                      <p className="text-[24px] font-bold">{peak}</p>
                      <p className="text-[13px] text-white/70">Peak viewers</p>
                    </div>
                  </div>
                  {save && (
                    <p className="mt-4 text-[15px] text-white/70">
                      {save === "saving" ? "Saving your video..." : save === "saved" ? "Your video was saved to your post." : "Your video wasn't saved."}
                    </p>
                  )}
                  {save === "failed" && session && (
                    <button
                      onClick={() => upload(session.liveId)}
                      className="mt-3 h-9 rounded-md bg-white px-4 text-[15px] font-semibold text-black hover:bg-white/90"
                    >
                      Try again
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          {phase === "ready" && <p className="mt-3 text-[15px] text-muted">Your webcam is ready. Add a description, choose who can see it, then click Go live.</p>}
        </section>

        <aside className="flex h-[420px] flex-col rounded-lg bg-card shadow-card xl:h-[calc(100vh-88px)] xl:w-[360px] xl:shrink-0">
          <h2 className="border-b border-divider px-4 py-3 text-[17px] font-semibold">Comments</h2>
          {session ? <LiveComments postId={session.postId} /> : <p className="m-auto px-6 text-center text-[15px] text-muted">Comments will appear here once you go live.</p>}
        </aside>
      </main>
    </div>
  );
}
