"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import { CloseIcon } from "@/components/icons";
import type { UserCard } from "@/lib/users";
import { loadReactors } from "./actions";
import { REACTIONS, reactionIcon, reactionOf, type ReactionType } from "./reactions";

type Reactor = { user: UserCard; type: ReactionType };

function ReactorsDialog({ postId, onClose }: { postId: string; onClose: () => void }) {
  const [list, setList] = useState<Reactor[] | null>(null);
  const [tab, setTab] = useState<ReactionType | "all">("all");

  useEffect(() => {
    loadReactors(postId).then(setList, () => setList([]));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [postId, onClose]);

  const counts = REACTIONS.map((r) => ({ type: r.type, n: list?.filter((x) => x.type === r.type).length ?? 0 }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);
  const shown = list?.filter((x) => tab === "all" || x.type === tab) ?? [];
  const tabClass = (on: boolean) => `flex h-[60px] items-center gap-1.5 border-b-[3px] px-4 text-[15px] font-semibold ${on ? "border-blue text-blue" : "border-transparent text-muted hover:bg-hover"}`;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Reactions" className="flex max-h-[min(600px,calc(100vh-32px))] w-full max-w-[548px] animate-pop flex-col rounded-lg bg-card shadow-menu">
        <div className="flex shrink-0 items-center border-b border-line pr-4 pl-2">
          <div className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
            <button type="button" onClick={() => setTab("all")} className={tabClass(tab === "all")}>
              All
            </button>
            {counts.map((c) => (
              <button key={c.type} type="button" onClick={() => setTab(c.type)} className={tabClass(tab === c.type)} aria-label={`${reactionOf(c.type).label} ${c.n}`}>
                <Image src={reactionIcon(c.type)} alt="" width={20} height={20} />
                {c.n}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-icon hover:bg-press">
            <CloseIcon />
          </button>
        </div>
        <div className="thin-scrollbar min-h-[200px] overflow-y-auto p-2">
          {!list && <div className="p-6 text-center text-[15px] text-muted">Loading...</div>}
          {shown.map(({ user, type }) => (
            <Link key={user.id} href={`/${user.username}`} onClick={onClose} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
              <span className="relative shrink-0">
                <Avatar user={user} size={40} />
                <Image src={reactionIcon(type)} alt={reactionOf(type).label} width={18} height={18} className="absolute -right-1 -bottom-1 rounded-full ring-2 ring-card" />
              </span>
              <span className="text-[15px] font-semibold">{user.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ReactorsButton({ postId, className, children }: { postId: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label="See who reacted to this" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <ReactorsDialog postId={postId} onClose={() => setOpen(false)} />}
    </>
  );
}
