"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { REACTIONS, reactionIcon, type ReactionType } from "./reactions";

export function ReactionPicker({ onPick, className }: { onPick: (type: ReactionType) => void; className?: string }) {
  return (
    <div role="toolbar" aria-label="Reactions" className={`absolute bottom-full z-30 mb-1 flex gap-0.5 rounded-full bg-card p-1 shadow-menu ${className ?? ""}`}>
      {REACTIONS.map((r, i) => (
        <button
          key={r.type}
          type="button"
          aria-label={r.label}
          onClick={() => onPick(r.type)}
          className="group relative h-[39px] w-[39px] animate-pop transition-transform duration-150 ease-out hover:-translate-y-1.5 hover:scale-[1.3]"
          style={{ animationDelay: `${i * 30}ms` }}
        >
          <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-2 py-0.5 text-[12px] font-semibold whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
            {r.label}
          </span>
          <Image src={reactionIcon(r.type)} alt="" width={39} height={39} draggable={false} />
        </button>
      ))}
    </div>
  );
}

type Props<T> = {
  mine: T | null;
  onReact: (type: ReactionType | null) => void;
  className?: string;
  label: string;
  pickerClass?: string;
  children: ReactNode;
};

export function ReactionButton<T extends string>({ mine, onReact, className, label, pickerClass, children }: Props<T>) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hover = (show: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(show), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const reacted = mine !== null && mine !== "dislike";

  return (
    <span className="relative inline-flex" onMouseEnter={() => hover(true, 550)} onMouseLeave={() => hover(false, 350)}>
      {open && (
        <ReactionPicker
          className={pickerClass ?? "left-0"}
          onPick={(type) => {
            setOpen(false);
            onReact(type);
          }}
        />
      )}
      <button
        type="button"
        aria-label={label}
        aria-pressed={reacted}
        className={className}
        onClick={() => {
          clearTimeout(timer.current);
          setOpen(false);
          onReact(reacted ? null : "like");
        }}
      >
        {children}
      </button>
    </span>
  );
}
