import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { SettingsNav, SettingsNavPlaceholder } from "@/components/settings/SettingsNav";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <Suspense fallback={<SettingsNavPlaceholder />}>
          <SettingsNav />
        </Suspense>
      </aside>
      <main className="flex min-w-0 flex-1 justify-center px-2 py-6 sm:px-8">
        <div className="w-full max-w-[680px]">{children}</div>
      </main>
    </div>
  );
}
