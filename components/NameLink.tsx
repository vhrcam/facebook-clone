"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import { getHoverCard, type HoverCardData } from "@/components/hovercard/actions";
import { DotsIcon, FriendsIcon, PinIcon, SchoolIcon, WorkIcon } from "@/components/icons";
import { PersonActions } from "@/components/search/PersonActions";

const cache = new Map<string, Promise<HoverCardData | null>>();
const load = (username: string) => {
  if (!cache.has(username)) cache.set(username, getHoverCard(username));
  return cache.get(username)!;
};

const WIDTH = 360;

function Line({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[15px]">
      <span className="mt-0.5 shrink-0 text-muted">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

function Card({ data }: { data: HoverCardData }) {
  const since = data.since ? new Date(data.since).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : null;
  const icon = { width: 20, height: 20 };
  return (
    <>
      <div className="flex gap-4">
        <Link href={data.story ? `/stories/${data.user.id}` : `/${data.user.username}`}>
          <Avatar user={data.user} size={96} story={data.story} />
        </Link>
        <div className="min-w-0 flex-1 pt-1">
          <Link href={`/${data.user.username}`} className="block text-[20px] font-bold leading-tight hover:underline">
            {data.user.name}
          </Link>
          <ul className="mt-2 space-y-1.5">
            {since && <Line icon={<FriendsIcon filled {...icon} />}>Became friends on {since}</Line>}
            {data.city && <Line icon={<PinIcon {...icon} />}>Lives in <b className="font-semibold">{data.city}</b></Line>}
            {data.work && <Line icon={<WorkIcon {...icon} />}>{data.work.includes(" at ") ? data.work : <>Works at <b className="font-semibold">{data.work}</b></>}</Line>}
            {!data.work && data.school && <Line icon={<SchoolIcon {...icon} />}>Studied at <b className="font-semibold">{data.school}</b></Line>}
            {data.mutual && (
              <Line icon={<FriendsIcon {...icon} />}>
                {data.mutual.count} mutual friend{data.mutual.count === 1 ? "" : "s"}
                {data.mutual.names.length > 0 && <>, including {data.mutual.names.join(" and ")}</>}
              </Line>
            )}
          </ul>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        {data.rel === "self" ? (
          <Link href={`/${data.user.username}`} className="flex h-9 flex-1 items-center justify-center rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
            View profile
          </Link>
        ) : (
          <div className="flex-1 [&>button]:w-full [&>button]:justify-center">
            <PersonActions userId={data.user.id} rel={data.rel} />
          </div>
        )}
        <button aria-label="More" className="grid h-9 w-12 place-items-center rounded-md bg-btn hover:bg-press">
          <DotsIcon width={16} height={16} />
        </button>
      </div>
    </>
  );
}

export function NameLink({ user, className }: { user: { name: string; username: string }; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [state, setState] = useState<{ data: HoverCardData; top: number; left: number; above: boolean } | null>(null);

  useEffect(() => {
    if (!state) return;
    const close = () => setState(null);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [state]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const data = await load(user.username);
      const el = ref.current;
      if (!data || !el) return;
      const r = el.getBoundingClientRect();
      const above = r.bottom + 260 > window.innerHeight && r.top > 260;
      setState({ data, above, top: above ? r.top - 8 : r.bottom + 8, left: Math.max(8, Math.min(r.left, window.innerWidth - WIDTH - 8)) });
    }, 500);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(null), 250);
  };

  return (
    <>
      <Link ref={ref} href={`/${user.username}`} onMouseEnter={show} onMouseLeave={hide} className={`font-semibold text-text hover:underline ${className ?? ""}`}>
        {user.name}
      </Link>
      {state &&
        createPortal(
          <div
            onMouseEnter={() => window.clearTimeout(timer.current)}
            onMouseLeave={hide}
            style={{ top: state.top, left: state.left, width: WIDTH, transform: state.above ? "translateY(-100%)" : undefined }}
            className="animate-pop fixed z-[60] rounded-lg bg-card p-4 text-left font-normal text-text shadow-menu"
          >
            <Card data={state.data} />
          </div>,
          document.body,
        )}
    </>
  );
}
