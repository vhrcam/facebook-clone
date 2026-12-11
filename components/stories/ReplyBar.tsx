"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SendIcon, ShareIcon } from "@/components/feed/icons";
import { REACTIONS, reactionIcon, type ReactionType } from "@/components/feed/reactions";
import { STORY_EMOJI } from "./emoji";
import { replyToStory } from "./replies";

type Float = { id: number; type: ReactionType; x: number };

function FloatingReaction({ float, onDone }: { float: Float; onDone: () => void }) {
  const ref = useRef<HTMLImageElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    const a = ref.current?.animate(
      [
        { transform: "translateY(0) scale(0.6)", opacity: 0 },
        { transform: "translateY(-60px) scale(1.2)", opacity: 1, offset: 0.2 },
        { transform: "translateY(-380px) scale(1.6)", opacity: 0 },
      ],
      { duration: 1600, easing: "ease-out", fill: "forwards" },
    );
    if (a) a.onfinish = () => done.current();
    return () => a?.cancel();
  }, []);
  return (
    <Image
      ref={ref}
      src={reactionIcon(float.type)}
      alt=""
      width={48}
      height={48}
      className="pointer-events-none absolute bottom-16 left-1/2 z-20"
      style={{ marginLeft: float.x }}
    />
  );
}

export function ReplyBar({ storyId, name, onHold }: { storyId: string; name: string; onHold: (hold: boolean) => void }) {
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [toast, setToast] = useState("");
  const [floats, setFloats] = useState<Float[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const count = useRef(0);
  const open = focused || !!text;

  useEffect(() => () => clearTimeout(timer.current), []);

  const say = (message: string) => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(""), 2000);
  };

  const send = async () => {
    if (!text.trim()) return;
    const body = text;
    setText("");
    input.current?.blur();
    say((await replyToStory(storyId, body).catch(() => false)) ? "Message sent" : "Couldn't send. Please try again.");
  };

  const react = async (type: ReactionType) => {
    setFloats((list) => [...list, { id: ++count.current, type, x: Math.round(Math.random() * 160) - 80 }]);
    if (!(await replyToStory(storyId, STORY_EMOJI[type]).catch(() => false))) say("Couldn't send. Please try again.");
  };

  return (
    <>
      {floats.map((f) => (
        <FloatingReaction key={f.id} float={f} onDone={() => setFloats((list) => list.filter((x) => x.id !== f.id))} />
      ))}
      {toast && (
        <div role="status" className="absolute bottom-[76px] left-1/2 z-20 -translate-x-1/2 rounded-lg bg-white px-4 py-2 text-[15px] font-semibold text-[#050505] shadow-menu">
          {toast}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 flex h-[72px] items-center justify-center gap-2 px-4 text-white">
        <button
          type="button"
          aria-label="Share story"
          title="Share"
          onClick={() => navigator.clipboard.writeText(window.location.href).then(() => say("Link copied"), () => {})}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/20"
        >
          <ShareIcon width={24} height={24} />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className={`flex h-11 items-center rounded-full border border-white/50 focus-within:border-white ${open ? "w-[min(100%,420px)]" : "min-w-0 flex-1 sm:w-[180px] sm:flex-none"}`}
        >
          <input
            ref={input}
            value={text}
            placeholder="Send message..."
            aria-label={`Send a message to ${name}`}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => {
              setFocused(true);
              onHold(true);
            }}
            onBlur={() => {
              setFocused(false);
              onHold(false);
            }}
            onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()}
            className="h-full min-w-0 flex-1 bg-transparent pl-4 text-[15px] outline-none placeholder:text-white/80"
          />
          {open && (
            <button type="submit" aria-label="Send" disabled={!text.trim()} onMouseDown={(e) => e.preventDefault()} className="mr-1 grid h-9 w-9 place-items-center rounded-full hover:bg-white/20 disabled:opacity-40">
              <SendIcon />
            </button>
          )}
        </form>
        {!open &&
          REACTIONS.map((r, i) => (
            <button
              key={r.type}
              type="button"
              aria-label={r.label}
              title={r.label}
              onClick={() => react(r.type)}
              className={`shrink-0 rounded-full transition-transform hover:scale-125 ${i > 1 ? "hidden sm:block" : ""}`}
            >
              <Image src={reactionIcon(r.type)} alt="" width={40} height={40} draggable={false} />
            </button>
          ))}
      </div>
    </>
  );
}
