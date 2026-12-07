import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { FriendsChips, FriendsChipsPlaceholder, FriendsNav, FriendsNavPlaceholder } from "@/components/friends/FriendsNav";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <Suspense fallback={<FriendsNavPlaceholder />}>
          <FriendsNav />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<FriendsChipsPlaceholder />}>
          <FriendsChips />
        </Suspense>
        <div className="px-4 py-6 md:px-8">{children}</div>
      </main>
    </div>
  );
}
