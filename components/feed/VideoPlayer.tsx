"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "@/components/stories/icons";

let current: HTMLVideoElement | null = null;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function start(el: HTMLVideoElement) {
  if (current && current !== el) current.pause();
  current = el;
  el.play().catch(() => {});
}

export function VideoPlayer({ src, poster, duration, width, height }: { src: string; poster: string | null; duration: number; width: number; height: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(duration / 1000);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.6 && document.visibilityState === "visible") start(el);
        else if (!el.paused) el.pause();
      },
      { threshold: [0, 0.6, 1] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (current === el) current = null;
    };
  }, []);

  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) start(el);
    else el.pause();
  };
  const round = "grid h-8 w-8 place-items-center rounded-full text-white hover:bg-white/20";

  return (
    <div className="group relative w-full overflow-hidden bg-black" style={{ aspectRatio: `${width} / ${height}`, maxHeight: 680 }}>
      <video
        ref={ref}
        src={src}
        poster={poster ?? undefined}
        muted
        loop
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
        className="h-full w-full cursor-pointer object-contain"
      />
      {paused && (
        <button type="button" aria-label="Play video" onClick={toggle} className="absolute top-1/2 left-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white">
          <PlayIcon width={28} height={28} />
        </button>
      )}
      {!paused && (
        <span className="absolute bottom-3 left-3 rounded bg-black/60 px-1.5 py-0.5 text-[12px] font-semibold text-white group-hover:hidden">
          {clock(Math.max(0, length - time))}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 hidden items-center gap-1 bg-gradient-to-t from-black/70 to-transparent px-2 pt-6 pb-2 group-hover:flex">
        <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={toggle} className={round}>
          {paused ? <PlayIcon width={18} height={18} /> : <PauseIcon width={18} height={18} />}
        </button>
        <span className="text-[12px] font-semibold text-white tabular-nums">
          {clock(time)} / {clock(length)}
        </span>
        <div
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onClick={(e) => {
            const el = ref.current;
            const box = e.currentTarget.getBoundingClientRect();
            if (el && length) el.currentTime = ((e.clientX - box.left) / box.width) * length;
          }}
          className="mx-2 h-1 flex-1 cursor-pointer rounded-full bg-white/30"
        >
          <div className="h-full rounded-full bg-white" style={{ width: `${length ? Math.min(100, (time / length) * 100) : 0}%` }} />
        </div>
      </div>
      <button
        type="button"
        aria-label={muted ? "Unmute" : "Mute"}
        onClick={() => setMuted(!muted)}
        className={`absolute right-2 bottom-2 ${round} bg-black/40`}
      >
        {muted ? <SoundOffIcon width={18} height={18} /> : <SoundOnIcon width={18} height={18} />}
      </button>
    </div>
  );
}
