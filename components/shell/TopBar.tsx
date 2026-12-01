import Link from "next/link";
import { Suspense } from "react";
import { FLogo } from "@/components/Logo";
import { MessengerButton } from "@/components/messenger/MessengerButton";
import { BRAND } from "@/lib/brand";
import { requestCount } from "@/lib/friends";
import { ensureBirthdayNotifications, unseenCount } from "@/lib/notifications";
import { currentUser } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { MenuButton } from "./MenuButton";
import { NavTabs, NavTabsPlaceholder } from "./NavTabs";
import { NotificationsButton } from "./NotificationsButton";
import { SearchBox, SearchPlaceholder } from "./SearchBox";

export const roundButton =
  "relative grid h-10 w-10 place-items-center rounded-full bg-btn text-text hover:bg-[color-mix(in_srgb,var(--btn),var(--text)_8%)]";

async function Tabs() {
  const user = await currentUser();
  return <NavTabs requests={await requestCount(user.id)} />;
}

async function Actions() {
  const user = await currentUser();
  await ensureBirthdayNotifications(user.id);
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

export function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-card px-4 shadow-bar">
      <div className="flex items-center">
        <Link href="/" aria-label={BRAND}>
          <FLogo size={40} />
        </Link>
        <Suspense fallback={<SearchPlaceholder />}>
          <SearchBox />
        </Suspense>
      </div>
      <div className="absolute left-1/2 top-0 h-full -translate-x-1/2">
        <Suspense fallback={<NavTabsPlaceholder />}>
          <Tabs />
        </Suspense>
      </div>
      <TopBarActions />
    </header>
  );
}
