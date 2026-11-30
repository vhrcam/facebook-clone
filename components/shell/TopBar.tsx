import Link from "next/link";
import { Suspense } from "react";
import { BellIcon, MenuIcon, MessengerIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { requestCount } from "@/lib/friends";
import { unseenCount } from "@/lib/notifications";
import { currentUser } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { Badge } from "./Badge";
import { NavTabs, NavTabsPlaceholder } from "./NavTabs";
import { SearchBox } from "./SearchBox";

export const roundButton =
  "relative grid h-10 w-10 place-items-center rounded-full bg-btn text-text hover:bg-[color-mix(in_srgb,var(--btn),var(--text)_8%)]";

async function Tabs() {
  const user = await currentUser();
  return <NavTabs requests={await requestCount(user.id)} />;
}

async function Actions() {
  const user = await currentUser();
  const unseen = await unseenCount(user.id);
  return (
    <div className="flex items-center gap-2">
      <button className={roundButton} aria-label="Menu" title="Menu">
        <MenuIcon />
      </button>
      <Link href="/messages" className={roundButton} aria-label="Messenger" title="Messenger">
        <MessengerIcon />
      </Link>
      <button className={roundButton} aria-label="Notifications" title="Notifications">
        <BellIcon />
        <Badge count={unseen} className="-right-1.5 -top-1.5" />
      </button>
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

export function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-card px-4 shadow-bar">
      <div className="flex items-center">
        <Link href="/" aria-label={BRAND}>
          <FLogo size={40} />
        </Link>
        <SearchBox />
      </div>
      <div className="absolute left-1/2 top-0 h-full -translate-x-1/2">
        <Suspense fallback={<NavTabsPlaceholder />}>
          <Tabs />
        </Suspense>
      </div>
      <Suspense fallback={<ActionsFallback />}>
        <Actions />
      </Suspense>
    </header>
  );
}
