import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { WatchChips, WatchChipsPlaceholder, WatchNav, WatchNavPlaceholder } from "@/components/watch/WatchNav";

export const metadata: Metadata = { title: "Video" };

export default function WatchLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<WatchNavPlaceholder />}>
          <WatchNav />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<WatchChipsPlaceholder />}>
          <WatchChips />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
