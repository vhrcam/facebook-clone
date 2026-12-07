import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { GroupsChips, GroupsNavPlaceholder } from "@/components/groups/GroupsNav";
import { GroupsNavLoader } from "@/components/groups/GroupsNavLoader";

export const metadata: Metadata = { title: "Groups" };

export default function GroupsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] lg:block">
        <Suspense fallback={<GroupsNavPlaceholder />}>
          <GroupsNavLoader />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense>
          <GroupsChips />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
