import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { ChevronDown } from "@/components/icons";
import { currentUser } from "@/lib/session";
import { DatingColor, FeedsColor, FriendsColor, GroupsColor, MarketplaceColor, MemoriesColor, MetaAIIcon, ReelsColor, SavedColor } from "./SidebarIcons";

const ITEMS = [
  { href: "/meta-ai", label: "Meta AI", Icon: MetaAIIcon },
  { href: "/friends", label: "Friends", Icon: FriendsColor },
  { href: "/memories", label: "Memories", Icon: MemoriesColor },
  { href: "/saved", label: "Saved", Icon: SavedColor },
  { href: "/groups", label: "Groups", Icon: GroupsColor },
  { href: "/reels", label: "Reels", Icon: ReelsColor },
  { href: "/marketplace", label: "Marketplace", Icon: MarketplaceColor },
  { href: "/feeds", label: "Feeds", Icon: FeedsColor },
  { href: "/dating", label: "Dating", Icon: DatingColor },
];

const row = "flex h-[52px] items-center gap-3 rounded-lg px-2 text-[15px] font-medium hover:bg-hover";

export const FOOTER_LINKS = "Privacy · Consumer Health Privacy · Terms · Advertising · Ad Choices · Cookies · More · Meta © 2026";

export async function LeftSidebar() {
  const user = await currentUser();
  return (
    <nav className="thin-scrollbar flex h-full flex-col overflow-y-auto px-2 pt-4">
      <Link href={`/${user.username}`} className={row}>
        <Avatar user={user} size={36} />
        {user.name}
      </Link>
      {ITEMS.map(({ href, label, Icon }) => (
        <Link key={href} href={href} className={row}>
          <Icon />
          {label}
        </Link>
      ))}
      <button className={row}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-btn">
          <ChevronDown width={20} height={20} />
        </span>
        See more
      </button>
      <p className="mt-auto px-2 py-4 text-[13px] leading-5 text-muted">{FOOTER_LINKS}</p>
    </nav>
  );
}

export function LeftSidebarFallback() {
  return (
    <div className="space-y-2 px-4 pt-6">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-2">
          <span className="h-9 w-9 rounded-full bg-btn" />
          <span className="h-3 w-32 rounded-full bg-btn" />
        </div>
      ))}
    </div>
  );
}
