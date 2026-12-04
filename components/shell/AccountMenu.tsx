"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "@/app/login/actions";
import { leaveAfter } from "@/components/auth/loadPage";
import { Avatar } from "@/components/Avatar";
import { AudienceFriendsIcon, ChevronDown, ChevronLeft, ChevronRight, GearIcon, HelpIcon, LockIcon, LogoutIcon, MoonIcon, ReportIcon } from "@/components/icons";
import { setTheme } from "./actions";
import { ReportDialog } from "./ReportDialog";
import { useDismiss } from "./useDismiss";

type Props = { user: { name: string; username: string; avatar: string | null }; theme: string };

const FOOTER = "Privacy · Consumer Health Privacy · Terms · Advertising · Ad Choices · Cookies · More · Meta © 2026";

export function applyTheme(theme: string) {
  const dark = theme === "dark" || (theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function Row({ icon, label, sub, chevron, onClick }: { icon: React.ReactNode; label: string; sub?: string; chevron?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text">{icon}</span>
      <span className="flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        {sub && <span className="block text-[12px] text-muted">{sub}</span>}
      </span>
      {chevron && <ChevronRight width={22} height={22} className="text-muted" />}
    </button>
  );
}

export function AccountMenu({ user, theme: initialTheme }: Props) {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"main" | "display" | "settings" | "help">("main");
  const [reporting, setReporting] = useState(false);
  const [theme, setLocalTheme] = useState(initialTheme);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    setPanel("main");
  }, []);
  useDismiss(ref, open, close);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" && !(e.target as HTMLElement | null)?.closest("input, textarea, [contenteditable=true]")) {
        e.preventDefault();
        setReporting(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const report = () => {
    close();
    setReporting(true);
  };

  const choose = (t: "light" | "dark" | "auto") => {
    setLocalTheme(t);
    applyTheme(t);
    setTheme(t);
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => (open ? close() : setOpen(true))} aria-label="Your profile" className="relative block rounded-full">
        <Avatar user={user} size={40} />
        <span className="absolute -bottom-0.5 -right-0.5 grid h-[14px] w-[14px] place-items-center rounded-full border-2 border-card bg-btn text-text">
          <ChevronDown width={10} height={10} strokeWidth={3} />
        </span>
      </button>
      {open && (
        <div className="animate-pop absolute right-0 top-12 w-[360px] origin-top-right rounded-lg bg-card p-4 text-text shadow-menu">
          {panel === "main" ? (
            <>
              <div className="rounded-lg p-1 shadow-[0_2px_12px_var(--shadow)]">
                <Link href={`/${user.username}`} onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
                  <Avatar user={user} size={36} />
                  <span className="text-[17px] font-semibold">{user.name}</span>
                </Link>
                <div className="mx-2 my-1 border-t border-divider" />
                <div className="p-2">
                  <Link
                    href={`/${user.username}`}
                    onClick={close}
                    className="flex h-9 items-center justify-center gap-2 rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
                  >
                    See all profiles
                  </Link>
                </div>
              </div>
              <div className="mt-3">
                <Row icon={<GearIcon />} label="Settings & privacy" chevron onClick={() => setPanel("settings")} />
                <Row icon={<HelpIcon />} label="Help & support" chevron onClick={() => setPanel("help")} />
                <Row icon={<ReportIcon />} label="Report a problem" sub="⌘ B" onClick={report} />
                <Row icon={<MoonIcon />} label="Display & accessibility" chevron onClick={() => setPanel("display")} />
                <form action={() => leaveAfter(signOut, "/")}>
                  <button className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">
                      <LogoutIcon />
                    </span>
                    <span className="text-[15px] font-medium">Log out</span>
                  </button>
                </form>
              </div>
              <p className="mt-2 px-2 text-[13px] leading-5 text-muted">{FOOTER}</p>
            </>
          ) : panel === "settings" ? (
            <div>
              <div className="mb-2 flex items-center gap-2">
                <button onClick={() => setPanel("main")} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full hover:bg-hover">
                  <ChevronLeft width={22} height={22} />
                </button>
                <h3 className="text-[24px] font-bold">Settings & privacy</h3>
              </div>
              {(
                [
                  ["/settings", "Settings", <GearIcon key="s" />],
                  ["/settings/password", "Password and security", <LockIcon key="p" />],
                  ["/settings/posts", "Default audience", <AudienceFriendsIcon key="a" />],
                  ["/settings/dark-mode", "Dark mode", <MoonIcon key="d" />],
                ] as const
              ).map(([href, label, icon]) => (
                <Link key={href} href={href} onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text">{icon}</span>
                  <span className="text-[15px] font-medium">{label}</span>
                </Link>
              ))}
            </div>
          ) : panel === "help" ? (
            <div>
              <div className="mb-2 flex items-center gap-2">
                <button onClick={() => setPanel("main")} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full hover:bg-hover">
                  <ChevronLeft width={22} height={22} />
                </button>
                <h3 className="text-[24px] font-bold">Help & support</h3>
              </div>
              {(
                [
                  ["/help", "Help Center", <HelpIcon key="h" />],
                  ["/support", "Support Inbox", <ReportIcon key="s" />],
                ] as const
              ).map(([href, label, icon]) => (
                <Link key={href} href={href} onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hover">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text">{icon}</span>
                  <span className="text-[15px] font-medium">{label}</span>
                </Link>
              ))}
              <Row icon={<ReportIcon />} label="Report a problem" onClick={report} />
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center gap-2">
                <button onClick={() => setPanel("main")} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full hover:bg-hover">
                  <ChevronLeft width={22} height={22} />
                </button>
                <h3 className="text-[24px] font-bold">Display & accessibility</h3>
              </div>
              <div className="flex gap-3 px-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn">
                  <MoonIcon />
                </span>
                <div className="flex-1">
                  <p className="text-[17px] font-semibold">Dark mode</p>
                  <p className="mb-2 text-[15px] leading-5 text-muted">Adjust the appearance of Facebook to reduce glare and give your eyes a break.</p>
                  {(
                    [
                      ["light", "Off"],
                      ["dark", "On"],
                      ["auto", "Automatic"],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value} className="-mx-2 flex cursor-pointer items-center justify-between rounded-lg p-2 hover:bg-hover">
                      <span className="text-[15px] font-medium">
                        {label}
                        {value === "auto" && (
                          <span className="block text-[13px] font-normal leading-4 text-muted">
                            We&apos;ll automatically adjust the display based on your device&apos;s system settings.
                          </span>
                        )}
                      </span>
                      <input type="radio" name="theme" checked={theme === value} onChange={() => choose(value)} className="h-5 w-5 accent-blue" />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {reporting && <ReportDialog onClose={() => setReporting(false)} />}
    </div>
  );
}
