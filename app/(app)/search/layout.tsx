import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { SearchChips, SearchChipsPlaceholder, SearchFilters, SearchFiltersPlaceholder } from "@/components/search/SearchFilters";

export const metadata: Metadata = { title: "Search results" };

export default function SearchLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <Suspense fallback={<SearchFiltersPlaceholder />}>
          <SearchFilters />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<SearchChipsPlaceholder />}>
          <SearchChips />
        </Suspense>
        <div className="flex justify-center px-2 py-4 sm:px-8">
          <div className="w-full max-w-[680px] space-y-4">{children}</div>
        </div>
      </main>
    </div>
  );
}
