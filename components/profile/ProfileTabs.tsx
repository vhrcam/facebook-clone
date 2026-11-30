"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretDown, DotsIcon } from "@/components/icons";

export function ProfileTabs({ username, own }: { username: string; own: boolean }) {
  const path = usePathname();
  const base = `/${username}`;
  const tabs = [
    ["All", base],
    ["About", `${base}/about`],
    ["Friends", `${base}/friends`],
    ["Photos", `${base}/photos`],
    [own ? "Reels" : "Check-ins", `${base}/${own ? "reels" : "map"}`],
  ];
  return (
    <div className="flex h-[60px] items-center justify-between">
      <nav className="no-scrollbar flex h-full overflow-x-auto">
        {tabs.map(([label, href]) => {
          const active = decodeURIComponent(path) === href;
          return (
            <Link
              key={label}
              href={href}
              className={`relative flex h-full shrink-0 items-center px-4 text-[15px] font-semibold ${active ? "text-link" : "text-muted"}`}
            >
              <span className={`rounded-md px-0 py-2 ${active ? "" : "hover:bg-hover"}`}>{label}</span>
              {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm bg-blue" />}
            </Link>
          );
        })}
        <button className="flex shrink-0 items-center gap-1 px-4 text-[15px] font-semibold text-muted hover:text-text">
          More <CaretDown width={16} height={16} />
        </button>
      </nav>
      <button aria-label="Profile settings" className="grid h-9 w-12 shrink-0 place-items-center rounded-md bg-btn hover:bg-press">
        <DotsIcon width={16} height={16} />
      </button>
    </div>
  );
}
