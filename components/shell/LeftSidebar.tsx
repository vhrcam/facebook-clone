import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CakeIcon, GamingIcon, GiftIcon, HeartIcon, MessengerIcon, VideoIcon } from "@/components/icons";
import { GroupThumb } from "@/components/groups/GroupsNav";
import { FlagIcon } from "@/components/pages/icons";
import { PageAvatar } from "@/components/pages/PageAvatar";
import { joinedGroups } from "@/lib/groups";
import { ownedPages } from "@/lib/pages";
import { currentUser } from "@/lib/session";
import { SeeMore } from "./SeeMore";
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

const Tile = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: bg }}>
    {children}
  </span>
);

const glyph = { width: 20, height: 20 };

const MORE = [
  { href: "/events", label: "Events", icon: <Tile bg="#f02849"><CakeIcon {...glyph} /></Tile> },
  { href: "/fundraisers", label: "Fundraisers", icon: <Tile bg="#f3425f"><HeartIcon {...glyph} /></Tile> },
  { href: "/gaming/videos", label: "Gaming Video", icon: <Tile bg="#1877f2"><GamingIcon filled {...glyph} /></Tile> },
  { href: "/messages", label: "Messenger", icon: <Tile bg="#a033ff"><MessengerIcon {...glyph} /></Tile> },
  { href: "/pay", label: "Orders and payments", icon: <Tile bg="#2abba7"><GiftIcon {...glyph} /></Tile> },
  { href: "/pages", label: "Pages", icon: <Tile bg="#f7923b"><FlagIcon {...glyph} /></Tile> },
  { href: "/gaming", label: "Play games", icon: <Tile bg="#7b61ff"><GamingIcon filled {...glyph} /></Tile> },
  { href: "/watch", label: "Video", icon: <Tile bg="#1877f2"><VideoIcon filled {...glyph} /></Tile> },
];

const row = "flex h-[52px] shrink-0 items-center gap-3 rounded-lg px-2 text-[15px] font-medium hover:bg-hover";

export const FOOTER_LINKS = "Privacy · Consumer Health Privacy · Terms · Advertising · Ad Choices · Cookies · More · Meta © 2026";

export async function LeftSidebar() {
  const user = await currentUser();
  const [groups, pages] = await Promise.all([joinedGroups(user.id), ownedPages(user.id)]);
  const shortcuts = [
    ...pages.slice(0, 3).map((p) => ({ id: p.id, href: `/p/${p.slug}`, name: p.name, thumb: <PageAvatar page={p} size={36} /> })),
    ...groups.slice(0, 6).map((g) => ({ id: g.id, href: `/groups/${g.slug}`, name: g.name, thumb: <GroupThumb cover={g.cover} name={g.name} size={36} /> })),
  ].slice(0, 6);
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
      <SeeMore className={row}>
        {MORE.map(({ href, label, icon }) => (
          <Link key={href} href={href} className={row}>
            {icon}
            {label}
          </Link>
        ))}
      </SeeMore>
      {shortcuts.length > 0 && (
        <>
          <div className="mx-2 my-2 border-t border-divider" />
          <h2 className="px-2 pb-1 pt-2 text-[17px] font-semibold text-muted">Your shortcuts</h2>
          {shortcuts.map((s) => (
            <Link key={s.id} href={s.href} className={row}>
              {s.thumb}
              <span className="line-clamp-2 leading-5">{s.name}</span>
            </Link>
          ))}
        </>
      )}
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
