"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GroupMore } from "./GroupActions";

export function GroupTabs({ group, canSee, admin, requests }: { group: { id: string; slug: string; name: string; description: string | null; privacy: string }; canSee: boolean; admin: boolean; requests: number }) {
  const slug = group.slug;
  const path = usePathname();
  const base = `/groups/${slug}`;
  const tabs: [string, string][] = [
    ["About", `${base}/about`],
    ["Discussion", base],
    ...(canSee
      ? ([
          ["People", `${base}/members`],
          ["Media", `${base}/media`],
        ] as [string, string][])
      : []),
    ...(admin ? ([[`Member requests${requests ? ` · ${requests}` : ""}`, `${base}/requests`]] as [string, string][]) : []),
  ];
  return (
    <div className="flex h-[60px] items-center justify-between">
      <nav className="no-scrollbar flex h-full overflow-x-auto">
        {tabs.map(([label, href]) => {
          const active = decodeURIComponent(path ?? "") === href;
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex h-full shrink-0 items-center px-4 text-[15px] font-semibold ${active ? "text-link" : "text-muted"}`}
            >
              <span className={`rounded-md px-0 py-2 ${active ? "" : "hover:bg-hover"}`}>{label}</span>
              {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm bg-blue" />}
            </Link>
          );
        })}
      </nav>
      <GroupMore group={{ ...group, admin }} />
    </div>
  );
}

export function GroupTabsPlaceholder() {
  return <div className="h-[60px]" />;
}
