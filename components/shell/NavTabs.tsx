"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLive } from "@/components/live/LiveProvider";
import { FriendsIcon, GamingIcon, HomeIcon, MarketplaceIcon, VideoIcon } from "@/components/icons";
import { Badge } from "./Badge";
import { getRequestCount } from "./nav-actions";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon, match: (p: string) => p === "/" || p === "/home" },
  { href: "/friends", label: "Friends", Icon: FriendsIcon, match: (p: string) => p.startsWith("/friends") },
  { href: "/watch", label: "Video", Icon: VideoIcon, match: (p: string) => p.startsWith("/watch") },
  { href: "/marketplace", label: "Marketplace", Icon: MarketplaceIcon, match: (p: string) => p.startsWith("/marketplace") },
  { href: "/gaming", label: "Gaming", Icon: GamingIcon, match: (p: string) => p.startsWith("/gaming") },
];

export function NavTabs({ requests = 0 }: { requests?: number }) {
  const [live, setLive] = useState({ base: requests, value: requests });
  useLive("friends", async () => setLive({ base: requests, value: await getRequestCount() }));
  return <Tabs path={usePathname()} requests={live.base === requests ? live.value : requests} />;
}

export function NavTabsPlaceholder() {
  return <Tabs path="" requests={0} />;
}

function Tabs({ path, requests }: { path: string; requests: number }) {
  return (
    <nav className="hidden h-full md:flex md:gap-2 lg:gap-3">
      {TABS.map(({ href, label, Icon, match }) => {
        const active = match(path);
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            title={label}
            className={`group relative flex h-full w-[72px] items-center justify-center lg:w-[112px] xl:w-[129px] ${active ? "text-blue" : "text-icon"}`}
          >
            <span className={`flex h-[48px] w-full items-center justify-center rounded-lg ${active ? "" : "group-hover:bg-hover"}`}>
              <span className="relative">
                <Icon filled={active} width={26} height={26} />
                {label === "Friends" && requests > 0 && <Badge count={requests} className="-right-3 -top-2" />}
              </span>
            </span>
            {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm bg-blue" />}
          </Link>
        );
      })}
    </nav>
  );
}
