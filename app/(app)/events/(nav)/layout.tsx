import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { EventsChips, EventsChipsPlaceholder, EventsNav, EventsNavPlaceholder } from "@/components/events/EventsNav";

export const metadata: Metadata = { title: "Events" };

export default function EventsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<EventsNavPlaceholder />}>
          <EventsNav />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<EventsChipsPlaceholder />}>
          <EventsChips />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
