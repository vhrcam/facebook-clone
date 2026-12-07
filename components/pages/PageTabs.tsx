"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PageTabs({ slug }: { slug: string }) {
  const path = decodeURIComponent(usePathname() ?? "");
  const base = `/p/${slug}`;
  const tabs = [
    ["Posts", base],
    ["About", `${base}/about`],
    ["Followers", `${base}/followers`],
    ["Photos", `${base}/photos`],
  ];
  return (
    <nav className="no-scrollbar flex h-[60px] overflow-x-auto">
      {tabs.map(([label, href]) => {
        const active = path === href;
        return (
          <Link key={href} href={href} className={`relative flex h-full shrink-0 items-center px-4 text-[15px] font-semibold ${active ? "text-link" : "text-muted"}`}>
            <span className={`rounded-md py-2 ${active ? "" : "hover:bg-hover"}`}>{label}</span>
            {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm bg-blue" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function PageTabsPlaceholder() {
  return <div className="h-[60px]" />;
}
