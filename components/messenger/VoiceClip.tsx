"use client";

import { useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/stories/icons";

const BARS = 26;

export const clipTime = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function wave(seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Array.from({ length: BARS }, (_, i) => {
    h = (h * 1103515245 + 12345 + i) | 0;
    return 0.3 + (Math.abs(h % 70) / 100);
  });
}

export function VoiceClip({ id, url, duration, mine }: { id: string; url: string; duration: number; mine: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const total = duration || 1;
  const done = Math.min(1, at / total);
  const bars = wave(id);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  };

  return (
    <div className={`flex w-[230px] items-center gap-2 rounded-[18px] px-2 py-1.5 ${mine ? "bg-blue text-white" : "bg-bubble text-text"}`}>
      <button
        type="button"
        aria-label={playing ? "Pause voice clip" : "Play voice clip"}
        onClick={toggle}
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${mine ? "bg-white text-blue" : "bg-blue text-white"}`}
      >
        {playing ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
      </button>
      <span className="flex h-7 min-w-0 flex-1 items-center gap-[2px]" aria-hidden>
        {bars.map((b, i) => (
          <span key={i} className={`w-[3px] shrink-0 rounded-full bg-current ${i / BARS < done ? "" : "opacity-40"}`} style={{ height: `${Math.round(b * 100)}%` }} />
        ))}
      </span>
      <span className="shrink-0 text-[13px] font-semibold tabular-nums">{clipTime(playing || at ? total - at : total)}</span>
      <audio
        ref={audio}
        src={url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setAt(0);
        }}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime * 1000)}
      />
    </div>
  );
}
