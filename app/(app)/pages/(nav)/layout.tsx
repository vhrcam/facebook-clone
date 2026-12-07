import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { PagesChips, PagesChipsPlaceholder, PagesNavPlaceholder } from "@/components/pages/PagesNav";
import { PagesNavLoader } from "@/components/pages/PagesNavLoader";

export const metadata: Metadata = { title: "Pages" };

export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<PagesNavPlaceholder />}>
          <PagesNavLoader />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<PagesChipsPlaceholder />}>
          <PagesChips />
        </Suspense>
        <div className="mx-auto max-w-[1100px] px-4 py-6 md:px-8">{children}</div>
      </main>
    </div>
  );
}
