"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessengerIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import { Badge } from "@/components/shell/Badge";
import { ChatsPanel } from "./ChatsPanel";

export function MessengerMenu({ initial, meId, className }: { initial: number; meId: string; className: string }) {
  const [count, setCount] = useState(initial);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (ref.current && !ref.current.contains(t) && !t.closest?.('[role="dialog"]')) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]') && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const refresh = async () => {
    const res = await fetch("/api/messages?count=1").catch(() => null);
    if (res?.ok) setCount((await res.json()).unread);
  };
  useLive<{ type: string; senderId: string }>("message", (e) => e.senderId !== meId && refresh());
  useLive<{ type: string; userId: string }>("seen", (e) => e.userId === meId && refresh());

  if (pathname.startsWith("/messages")) return null;

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Messenger"
        title="Messenger"
        onClick={() => setOpen(!open)}
        className={`${className} ${open ? "!bg-blue-soft !text-link" : ""}`}
      >
        <MessengerIcon />
        <Badge count={count} className="-right-1.5 -top-1.5" />
      </button>
      {open && (
        <div className="animate-pop absolute right-[-96px] top-12 z-50 flex max-h-[calc(100vh-72px)] w-[360px] origin-top-right flex-col overflow-hidden rounded-lg bg-card shadow-menu">
          <ChatsPanel
            meId={meId}
            menu
            onDone={close}
            onOpen={(userId, threadId, group) => {
              close();
              const unhandled = window.dispatchEvent(new CustomEvent("open-chat", { detail: group ? { threadId } : { userId }, cancelable: true }));
              if (unhandled) router.push(`/messages/t/${threadId ?? userId}`);
            }}
            onNew={() => {
              close();
              if (window.dispatchEvent(new Event("new-chat", { cancelable: true }))) router.push("/messages/new");
            }}
          />
        </div>
      )}
    </div>
  );
}
