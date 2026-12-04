"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addFriend, cancelFriendRequest, removeSuggestion } from "@/app/(app)/friends/actions";
import { Silhouette } from "@/components/Avatar";
import { ChevronLeft, ChevronRight, CloseIcon, PersonAddIcon } from "@/components/icons";

type Item = { user: { id: string; name: string; username: string; avatar: string | null }; mutual: { count: number; users: { id: string; name: string; avatar: string | null }[] } };

export function PeopleYouMayKnow({
  items: initial,
  togglable,
  startHidden = false,
  className = "mb-4",
}: {
  items: Item[];
  togglable?: boolean;
  startHidden?: boolean;
  className?: string;
}) {
  const [items, setItems] = useState(initial);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState(startHidden);
  const [edges, setEdges] = useState({ left: false, right: true });
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!togglable) return;
    const toggle = () => setHidden((h) => !h);
    window.addEventListener("toggle-pymk", toggle);
    return () => window.removeEventListener("toggle-pymk", toggle);
  }, [togglable]);

  if (hidden || !items.length) return null;

  const onScroll = () => {
    const el = strip.current!;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * 496, behavior: "smooth" });

  return (
    <section className={`rounded-lg bg-card py-3 shadow-card ring-1 ring-line ${className}`}>
      <div className="flex items-center justify-between px-4 pb-3">
        <h2 className="text-[17px] font-semibold">People You May Know</h2>
        <Link href="/friends/suggestions" className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all
        </Link>
      </div>
      <div className="relative">
        <div ref={strip} onScroll={onScroll} className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4">
          {items.map(({ user, mutual }) => (
            <div key={user.id} className="relative w-[236px] shrink-0 overflow-hidden rounded-lg bg-card shadow-[0_1px_4px_var(--shadow-strong)]">
              <Link href={`/${user.username}`} className="relative block aspect-square">
                {user.avatar ? (
                  <Image src={user.avatar} alt={user.name} fill sizes="236px" className="object-cover" />
                ) : (
                  <Silhouette className="h-full w-full" />
                )}
              </Link>
              <button
                aria-label="Remove"
                onClick={() => {
                  setItems((all) => all.filter((i) => i.user.id !== user.id));
                  removeSuggestion(user.id);
                }}
                className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white hover:bg-black/60"
              >
                <CloseIcon width={18} height={18} />
              </button>
              <div className="p-3">
                <Link href={`/${user.username}`} className="block truncate text-[17px] font-semibold hover:underline">
                  {user.name}
                </Link>
                <p className="mt-0.5 h-5 text-[15px] text-muted">
                  {mutual.count ? `${mutual.count} mutual friend${mutual.count === 1 ? "" : "s"}` : ""}
                </p>
                {sent.has(user.id) ? (
                  <button
                    onClick={() => {
                      setSent((s) => new Set([...s].filter((id) => id !== user.id)));
                      cancelFriendRequest(user.id);
                    }}
                    className="mt-3 h-9 w-full rounded-md bg-btn text-[15px] font-semibold hover:bg-press"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setSent((s) => new Set(s).add(user.id));
                      addFriend(user.id);
                    }}
                    className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
                  >
                    <PersonAddIcon width={16} height={16} />
                    Add friend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {edges.left && (
          <button onClick={() => scroll(-1)} aria-label="Previous" className="absolute left-2 top-[100px] grid h-12 w-12 place-items-center rounded-full bg-card text-muted shadow-menu hover:bg-input">
            <ChevronLeft width={24} height={24} />
          </button>
        )}
        {edges.right && items.length > 2 && (
          <button onClick={() => scroll(1)} aria-label="Next" className="absolute right-2 top-[100px] grid h-12 w-12 place-items-center rounded-full bg-card text-muted shadow-menu hover:bg-input">
            <ChevronRight width={24} height={24} />
          </button>
        )}
      </div>
    </section>
  );
}
