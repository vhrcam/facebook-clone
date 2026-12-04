"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import { CaretDown, CheckIcon } from "@/components/icons";
import type { Audience, Post } from "@/lib/posts";
import { sharePost } from "./actions";
import { Dialog } from "./Dialog";
import { LinkIcon } from "./icons";
import { useMe } from "./me";
import { AudienceIcon, postHref } from "./PostCard";
import { announcePost, refreshPost } from "./store";

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: "public", label: "Public" },
  { value: "friends", label: "Friends" },
  { value: "only_me", label: "Only me" },
];

function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);
  return createPortal(
    <div role="status" className="fixed bottom-4 left-4 z-50 flex animate-pop items-center gap-3 rounded-lg bg-card px-4 py-3 text-[15px] shadow-menu">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-blue text-white">
        <CheckIcon width={14} height={14} />
      </span>
      {text}
    </div>,
    document.body,
  );
}

function ShareDialog({ post, onClose, onDone }: { post: Post; onClose: () => void; onDone: (message: string) => void }) {
  const me = useMe();
  const [text, setText] = useState("");
  const [audience, setAudience] = useState<Audience>("friends");
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const original = post.shared ?? post;

  const share = async () => {
    setBusy(true);
    const created = await sharePost(post.id, text, audience).catch(() => null);
    setBusy(false);
    if (!created) return;
    refreshPost(original.id);
    announcePost(created);
    onDone("Shared to your Feed.");
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(`${location.origin}${postHref(original)}`).catch(() => {});
    onDone("Link copied to clipboard.");
  };

  return (
    <Dialog title="Share" onClose={onClose}>
      <div className="px-4 pt-4">
        <div className="flex items-center gap-2">
          <Avatar user={me} size={40} />
          <div>
            <div className="text-[15px] font-semibold">{me.name}</div>
            <div className="mt-1 flex gap-1">
              <span className="flex h-6 items-center rounded-md bg-btn px-2 text-[13px] font-semibold">Feed</span>
              <div className="relative">
                <button type="button" onClick={() => setMenu(!menu)} className="flex h-6 items-center gap-1 rounded-md bg-btn px-2 text-[13px] font-semibold hover:bg-press">
                  <AudienceIcon audience={audience} />
                  {AUDIENCES.find((a) => a.value === audience)!.label}
                  <CaretDown width={14} height={14} />
                </button>
                {menu && (
                  <div className="absolute top-full left-0 z-30 mt-1 w-48 rounded-lg bg-card p-2 shadow-menu">
                    {AUDIENCES.map((a) => (
                      <button
                        key={a.value}
                        type="button"
                        onClick={() => {
                          setAudience(a.value);
                          setMenu(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[15px] font-semibold hover:bg-hover"
                      >
                        <AudienceIcon audience={a.value} size={16} />
                        <span className="flex-1">{a.label}</span>
                        {a.value === audience && <CheckIcon width={16} height={16} className="text-blue" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say something about this..."
          aria-label="Say something about this..."
          rows={3}
          className="mt-3 block w-full resize-none bg-transparent text-[15px] leading-5 outline-none placeholder:text-muted"
        />
        <div className="flex justify-end pb-4">
          <button type="button" disabled={busy} onClick={share} className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
            {busy ? "Sharing..." : "Share now"}
          </button>
        </div>
      </div>
      <div className="border-t border-line px-4 py-3">
        <div className="text-[17px] font-semibold">Share to</div>
        <button type="button" onClick={copy} className="mt-2 flex w-20 flex-col items-center gap-1 rounded-lg py-1 text-[13px] hover:bg-hover">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-btn text-text">
            <LinkIcon />
          </span>
          Copy link
        </button>
      </div>
    </Dialog>
  );
}

export function ShareButton({ post, className, children }: { post: Post; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  if ((post.shared ?? post).group?.privacy === "private") return null;
  return (
    <>
      <button type="button" aria-label="Share" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && (
        <ShareDialog
          post={post}
          onClose={() => setOpen(false)}
          onDone={(message) => {
            setOpen(false);
            setToast(message);
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </>
  );
}
