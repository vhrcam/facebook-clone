"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BellIcon, DotsIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import type { Notification } from "@/lib/notifications";
import { Badge } from "./Badge";
import { getUnseen, loadNotifications, readAllNotifications } from "./notification-actions";
import { NotificationSections } from "./NotificationList";
import { useDismiss } from "./useDismiss";

function useTitleCount(count: number) {
  useEffect(() => {
    const apply = () => {
      const base = document.title.replace(/^\(\d+\+?\) /, "");
      const want = count > 0 ? `(${count > 19 ? "20+" : count}) ${base}` : base;
      if (document.title !== want) document.title = want;
    };
    apply();
    const observer = new MutationObserver(apply);
    const title = document.querySelector("title");
    if (title) observer.observe(title, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [count]);
}

export function NotificationsButton({ initial, className }: { initial: number; className: string }) {
  const [count, setCount] = useState(initial);
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [list, setList] = useState<Notification[] | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  useTitleCount(count);

  const load = useCallback(async (unread: boolean) => {
    setList(await loadNotifications(unread));
    setCount(0);
  }, []);

  useLive("notification", async () => {
    if (open) load(unreadOnly);
    else setCount(await getUnseen());
  });

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Notifications"
        title="Notifications"
        onClick={() => {
          if (open) return close();
          setOpen(true);
          load(unreadOnly);
        }}
        className={`${className} ${open ? "!bg-blue-soft !text-link" : ""}`}
      >
        <BellIcon />
        <Badge count={count} className="-right-1.5 -top-1.5" />
      </button>
      {open && (
        <div className="animate-pop thin-scrollbar absolute right-[-48px] top-12 max-h-[calc(100vh-72px)] w-[360px] origin-top-right overflow-y-auto rounded-lg bg-card p-2 shadow-menu sm:right-0">
          <div className="flex items-center justify-between px-2 pt-1">
            <h2 className="text-[24px] font-bold">Notifications</h2>
            <button
              aria-label="Mark all as read"
              title="Mark all as read"
              onClick={async () => {
                await readAllNotifications();
                load(unreadOnly);
              }}
              className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-hover"
            >
              <DotsIcon width={18} height={18} />
            </button>
          </div>
          <div className="flex gap-1 px-2 py-2">
            {[false, true].map((unread) => (
              <button
                key={String(unread)}
                onClick={() => {
                  setUnreadOnly(unread);
                  load(unread);
                }}
                className={`h-9 rounded-full px-3 text-[15px] font-semibold ${unreadOnly === unread ? "bg-blue-soft text-link" : "hover:bg-hover"}`}
              >
                {unread ? "Unread" : "All"}
              </button>
            ))}
          </div>
          {list ? (
            <NotificationSections list={list} onOpen={close} seeAll />
          ) : (
            <div className="space-y-3 p-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="h-14 w-14 rounded-full bg-btn" />
                  <span className="h-3 flex-1 rounded-full bg-btn" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
