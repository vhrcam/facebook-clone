import Link from "next/link";
import { Suspense } from "react";
import { MessengerIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { MessengerButton } from "@/components/messenger/MessengerButton";
import { BRAND } from "@/lib/brand";
import { requestCount } from "@/lib/friends";
import { unreadCount } from "@/lib/messages";
import { ensureMemoryNotifications } from "@/lib/memories";
import { ensureBirthdayNotifications, unseenCount } from "@/lib/notifications";
import { currentUser } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { Badge } from "./Badge";
import { MenuButton } from "./MenuButton";
import { MobileCreate } from "./MobileCreate";
import { MobileTabs, MobileTabsPlaceholder } from "./MobileTabs";
import { NavTabs, NavTabsPlaceholder } from "./NavTabs";
import { NotificationsButton } from "./NotificationsButton";
import { SearchBox, SearchPlaceholder } from "./SearchBox";

export const roundButton =
  "relative grid h-10 w-10 place-items-center rounded-full bg-btn text-text hover:bg-[color-mix(in_srgb,var(--btn),var(--text)_8%)]";

async function Tabs() {
  const user = await currentUser();
  return <NavTabs requests={await requestCount(user.id)} />;
}

async function Search() {
  const user = await currentUser();
  return <SearchBox username={user.username} />;
}

async function Actions() {
  const user = await currentUser();
  await Promise.all([ensureBirthdayNotifications(user.id), ensureMemoryNotifications(user.id)]);
  const unseen = await unseenCount(user.id);
  return (
    <div className="flex items-center gap-2">
      <MenuButton className={roundButton} />
      <MessengerButton className={roundButton} />
      <NotificationsButton initial={unseen} className={roundButton} />
      <AccountMenu user={user} theme={user.theme} />
    </div>
  );
}

function ActionsFallback() {
  return (
    <div className="flex items-center gap-2">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-10 w-10 rounded-full bg-btn" />
      ))}
    </div>
  );
}

export function TopBarActions() {
  return (
    <Suspense fallback={<ActionsFallback />}>
      <Actions />
    </Suspense>
  );
}

const smallRound = "relative grid h-9 w-9 place-items-center rounded-full bg-btn text-text";

async function PhoneBar() {
  const user = await currentUser();
  await Promise.all([ensureBirthdayNotifications(user.id), ensureMemoryNotifications(user.id)]);
  const [requests, unseen, unread] = await Promise.all([requestCount(user.id), unseenCount(user.id), unreadCount(user.id)]);
  return (
    <>
      <div className="flex h-12 items-center justify-between px-3">
        <Link href="/" aria-label={BRAND} className="text-[28px] font-bold tracking-[-0.04em] text-blue">
          {BRAND.toLowerCase()}
        </Link>
        <div className="flex items-center gap-2">
          <MobileCreate className={smallRound} />
          <Suspense fallback={<SearchPlaceholder />}>
            <SearchBox username={user.username} />
          </Suspense>
          <Link href="/messages" aria-label="Messenger" className={smallRound}>
            <MessengerIcon width={20} height={20} />
            <Badge count={unread} className="-right-1.5 -top-1.5" />
          </Link>
        </div>
      </div>
      <MobileTabs requests={requests} unseen={unseen} />
    </>
  );
}

function PhoneBarFallback() {
  return (
    <>
      <div className="flex h-12 items-center px-3 text-[28px] font-bold tracking-[-0.04em] text-blue">{BRAND.toLowerCase()}</div>
      <MobileTabsPlaceholder />
    </>
  );
}

export function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-card shadow-bar">
      <div className="relative hidden h-14 items-center justify-between px-4 md:flex">
        <div className="flex items-center">
          <Link href="/" aria-label={BRAND}>
            <FLogo size={40} />
          </Link>
          <Suspense fallback={<SearchPlaceholder />}>
            <Search />
          </Suspense>
        </div>
        <div className="absolute left-1/2 top-0 h-full -translate-x-1/2">
          <Suspense fallback={<NavTabsPlaceholder />}>
            <Tabs />
          </Suspense>
        </div>
        <TopBarActions />
      </div>
      <div className="md:hidden">
        <Suspense fallback={<PhoneBarFallback />}>
          <PhoneBar />
        </Suspense>
      </div>
    </header>
  );
}
