import Link from "next/link";
import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";

function Corner() {
  return (
    <>
      <Link href="/" aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-btn text-text hover:bg-press">
        <CloseIcon />
      </Link>
      <Link href="/" aria-label={BRAND}>
        <FLogo size={40} />
      </Link>
    </>
  );
}

export function StoryFrame({ panel, actions, dark, stack, children }: { panel: ReactNode; actions: ReactNode; dark?: boolean; stack?: boolean; children: ReactNode }) {
  return (
    <div className={`relative flex h-screen overflow-hidden ${stack ? "max-md:h-auto max-md:min-h-screen max-md:flex-col max-md:overflow-visible" : ""}`}>
      <div className="absolute top-2 right-4 z-30">{actions}</div>
      {!stack && (
        <div className="absolute top-2 left-4 z-30 flex items-center gap-2 md:hidden">
          <Corner />
        </div>
      )}
      <aside className={`${stack ? "flex max-md:w-full" : "hidden"} w-[360px] shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] md:flex`}>
        <div className="flex h-14 shrink-0 items-center gap-2 px-4">
          <Corner />
        </div>
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">{panel}</div>
      </aside>
      <main className={`relative min-w-0 flex-1 ${stack ? "max-md:h-[85vh] max-md:flex-none" : ""} ${dark ? "bg-black" : "bg-wash"}`}>{children}</main>
    </div>
  );
}
