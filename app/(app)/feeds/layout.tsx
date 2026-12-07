import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { FeedsChips, FeedsChipsPlaceholder, FeedsNavPlaceholder } from "@/components/feeds/FeedsNav";
import { FeedsNavLoader } from "@/components/feeds/FeedsNavLoader";

export const metadata: Metadata = { title: "Feeds" };

export default function FeedsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<FeedsNavPlaceholder />}>
          <FeedsNavLoader />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<FeedsChipsPlaceholder />}>
          <FeedsChips />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
