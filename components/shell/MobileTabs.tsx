"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLive } from "@/components/live/LiveProvider";
import { BellIcon, FriendsIcon, HamburgerIcon, HomeIcon, MarketplaceIcon, VideoIcon } from "@/components/icons";
import { Badge } from "./Badge";
import { getRequestCount } from "./nav-actions";
import { getUnseen } from "./notification-actions";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon, match: (p: string) => p === "/" || p === "/home" },
  { href: "/friends", label: "Friends", Icon: FriendsIcon, match: (p: string) => p.startsWith("/friends") },
  { href: "/watch", label: "Video", Icon: VideoIcon, match: (p: string) => p.startsWith("/watch") },
  { href: "/marketplace", label: "Marketplace", Icon: MarketplaceIcon, match: (p: string) => p.startsWith("/marketplace") },
  { href: "/notifications", label: "Notifications", Icon: BellIcon, match: (p: string) => p.startsWith("/notifications") },
  { href: "/menu", label: "Menu", Icon: HamburgerIcon, match: (p: string) => p.startsWith("/menu") },
];

export function MobileTabs({ requests: initialRequests, unseen: initialUnseen }: { requests: number; unseen: number }) {
  const path = usePathname() ?? "";
  const [requests, setRequests] = useState(initialRequests);
  const [unseen, setUnseen] = useState(initialUnseen);
  useLive("friends", async () => setRequests(await getRequestCount()));
  useLive("notification", async () => setUnseen(await getUnseen()));
  return <Tabs path={path} counts={{ Friends: requests, Notifications: path.startsWith("/notifications") ? 0 : unseen }} />;
}

export function MobileTabsPlaceholder() {
  return <Tabs path="" counts={{}} />;
}

function Tabs({ path, counts }: { path: string; counts: Record<string, number> }) {
  return (
    <nav className="flex h-11 border-t border-divider">
      {TABS.map(({ href, label, Icon, match }) => {
        const active = match(path);
        return (
          <Link key={href} href={href} aria-label={label} className={`relative flex flex-1 items-center justify-center ${active ? "text-blue" : "text-icon"}`}>
            <span className="relative">
              {Icon === HamburgerIcon || Icon === BellIcon ? <Icon width={24} height={24} /> : <Icon filled={active} width={24} height={24} />}
              {(counts[label] ?? 0) > 0 && <Badge count={counts[label]} className="-right-3 -top-2" />}
            </span>
            {active && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm bg-blue" />}
          </Link>
        );
      })}
    </nav>
  );
}
