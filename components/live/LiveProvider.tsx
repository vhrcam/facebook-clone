"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { isLeaving } from "@/components/auth/loadPage";

type Event = { type: string; [key: string]: unknown };
type Handler = (event: Event) => void;
type Live = { handlers: Map<string, Set<Handler>>; on: (type: string, fn: Handler) => () => void };

const LiveContext = createContext<Live | null>(null);

function createLive(): Live {
  const handlers = new Map<string, Set<Handler>>();
  return {
    handlers,
    on(type, fn) {
      let set = handlers.get(type);
      if (!set) handlers.set(type, (set = new Set()));
      set.add(fn);
      return () => {
        set.delete(fn);
      };
    },
  };
}

export function LiveProvider({ children }: { children: ReactNode }) {
  const [live] = useState(createLive);

  useEffect(() => {
    const source = new EventSource("/api/live");
    source.onmessage = (e) => {
      const event = JSON.parse(e.data) as Event;
      if (event.type === "signed_out") setTimeout(() => !isLeaving() && window.location.reload(), 1000);
      live.handlers.get(event.type)?.forEach((fn) => fn(event));
    };
    const onShow = (e: PageTransitionEvent) => e.persisted && window.location.reload();
    window.addEventListener("pageshow", onShow);
    return () => {
      source.close();
      window.removeEventListener("pageshow", onShow);
    };
  }, [live]);

  return <LiveContext value={live}>{children}</LiveContext>;
}

export function useLive<T extends Event = Event>(type: string, handler: (event: T) => void) {
  const live = useContext(LiveContext);
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => live?.on(type, (e) => latest.current(e as T)), [live, type]);
}
