import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { MarketplaceChips, MarketplaceChipsPlaceholder, MarketplaceNavPlaceholder } from "@/components/marketplace/MarketplaceNav";
import { MarketplaceNavLoader } from "@/components/marketplace/MarketplaceNavLoader";

export const metadata: Metadata = { title: "Marketplace" };

export default function MarketplaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<MarketplaceNavPlaceholder />}>
          <MarketplaceNavLoader />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<MarketplaceChipsPlaceholder />}>
          <MarketplaceChips />
        </Suspense>
        <div className="px-4 py-5 lg:px-6">{children}</div>
      </main>
    </div>
  );
}
