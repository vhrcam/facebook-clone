import Link from "next/link";
import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";

export function StoryFrame({ panel, actions, dark, children }: { panel: ReactNode; actions: ReactNode; dark?: boolean; children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="hidden w-[360px] shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] md:flex">
        <div className="flex h-14 shrink-0 items-center gap-2 px-4">
          <Link href="/" aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-btn text-text hover:bg-press">
            <CloseIcon />
          </Link>
          <Link href="/" aria-label={BRAND}>
            <FLogo size={40} />
          </Link>
        </div>
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">{panel}</div>
      </aside>
      <main className={`relative min-w-0 flex-1 ${dark ? "bg-black" : "bg-wash"}`}>
        <div className="absolute top-2 right-4 z-30">{actions}</div>
        {children}
      </main>
    </div>
  );
}
