import Link from "next/link";
import type { ReactNode } from "react";
import { BellIcon } from "@/components/icons";
import { SectionChips } from "@/components/shell/SectionChips";
import { MemoriesColor } from "@/components/shell/SidebarIcons";

export function MemoriesShell({ active, children }: { active: "home" | "notifications"; children: ReactNode }) {
  const row = (on: boolean) => `flex w-full items-center gap-3 rounded-lg p-2 text-left text-[15px] font-semibold ${on ? "bg-hover" : "hover:bg-hover"}`;
  return (
    <div className="flex min-h-page">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <h1 className="px-4 pt-5 pb-3 text-2xl font-bold">Memories</h1>
        <div className="space-y-1 px-2">
          <Link href="/memories" className={row(active === "home")}>
            <span className="grid h-9 w-9 place-items-center">
              <MemoriesColor />
            </span>
            Memories Home
          </Link>
          <Link href="/memories/notifications" className={row(active === "notifications")}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${active === "notifications" ? "bg-blue text-white" : "bg-btn text-text"}`}>
              <BellIcon width={20} height={20} />
            </span>
            Notifications
          </Link>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <SectionChips
          title="Memories"
          className="md:hidden"
          chips={[
            { href: "/memories", label: "Memories Home", active: active === "home" },
            { href: "/memories/notifications", label: "Notifications", active: active === "notifications" },
          ]}
        />
        <div className="px-4 py-6 md:px-8">
          <div className="mx-auto max-w-[680px] space-y-4">{children}</div>
        </div>
      </main>
    </div>
  );
}
