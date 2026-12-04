"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Dropdown } from "@/components/groups/Dropdown";
import { CaretDown, DotsIcon } from "@/components/icons";
import { SECTIONS } from "./Sections";

export function ProfileTabs({ username, own }: { username: string; own: boolean }) {
  const path = decodeURIComponent(usePathname() ?? "");
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const base = `/${username}`;
  const tabs: [string, string][] = [
    ["All", base],
    ["About", `${base}/about`],
    ["Friends", `${base}/friends`],
    ["Photos", `${base}/photos`],
    [own ? "Reels" : "Check-ins", `${base}/${own ? "reels" : "map"}`],
  ];
  const section = SECTIONS.find(([slug]) => path === `${base}/${slug}` && !tabs.some(([, href]) => href === path));
  if (section) tabs.push([section[1], `${base}/${section[0]}`]);
  return (
    <div className="flex h-[60px] items-center justify-between gap-2">
      <div className="flex h-full min-w-0 items-center">
        <nav className="no-scrollbar flex h-full min-w-0 overflow-x-auto">
          {tabs.map(([label, href]) => {
            const active = path === href;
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
        <Dropdown
          align="left"
          button={
            <>
              More <CaretDown width={16} height={16} />
            </>
          }
          className="flex h-9 shrink-0 items-center gap-1 rounded-md px-4 text-[15px] font-semibold text-muted hover:bg-hover hover:text-text"
          items={SECTIONS.filter(([slug]) => !tabs.some(([, href]) => href === `${base}/${slug}`)).map(([slug, label]) => ({
            label,
            onSelect: () => router.push(`${base}/${slug}`),
          }))}
        />
      </div>
      <Dropdown
        label="Profile settings"
        button={<DotsIcon width={16} height={16} />}
        className="grid h-9 w-12 shrink-0 place-items-center rounded-md bg-btn hover:bg-press"
        items={[
          {
            label: copied ? "Link copied" : "Copy link to profile",
            onSelect: () => {
              navigator.clipboard?.writeText(`${window.location.origin}${base}`);
              setCopied(true);
            },
          },
          ...(own ? [{ label: "Settings & privacy", onSelect: () => router.push("/settings") }] : []),
        ]}
      />
    </div>
  );
}
