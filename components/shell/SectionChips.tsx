"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CloseIcon, PlusIcon, SearchIcon } from "@/components/icons";

export type Chip = { href: string; label: string; active: boolean };

export const chipClass = (active: boolean) =>
  `flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[15px] font-semibold ${active ? "bg-blue-soft text-link" : "bg-btn text-text"}`;

const roundButton = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text";

export function SectionChips({
  title,
  chips,
  className,
  create,
  search,
  extra,
  children,
}: {
  title: ReactNode;
  chips: Chip[];
  className: string;
  create?: { href: string; label: string };
  search?: { placeholder: string; href: string };
  extra?: ReactNode;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const row = useRef<HTMLDivElement>(null);
  const active = chips.find((c) => c.active)?.href ?? "";
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>("[data-active]");
    if (row.current && el) row.current.scrollLeft = el.offsetLeft - (row.current.clientWidth - el.offsetWidth) / 2;
  }, [active]);
  return (
    <div className={`bg-card px-4 pb-3 shadow-[0_1px_2px_var(--shadow)] ${className}`}>
      <div className="flex h-12 items-center gap-2">
        {searching && search ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) router.push(`${search.href}${encodeURIComponent(q.trim())}`);
            }}
            className="flex h-9 flex-1 items-center gap-2 rounded-full bg-input px-3"
          >
            <SearchIcon width={16} height={16} className="text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={search.placeholder}
              aria-label={search.placeholder}
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
            />
          </form>
        ) : (
          <h1 className="min-w-0 flex-1 truncate text-[24px] font-bold">{title}</h1>
        )}
        {create && !searching && (
          <Link href={create.href} aria-label={create.label} className={roundButton}>
            <PlusIcon width={20} height={20} />
          </Link>
        )}
        {search && (
          <button type="button" aria-label={searching ? "Close search" : search.placeholder} onClick={() => setSearching(!searching)} className={roundButton}>
            {searching ? <CloseIcon width={18} height={18} /> : <SearchIcon width={20} height={20} />}
          </button>
        )}
      </div>
      <div ref={row} className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4">
        {chips.map((c) => (
          <Link key={c.href} href={c.href} aria-current={c.active ? "page" : undefined} data-active={c.active || undefined} className={chipClass(c.active)}>
            {c.label}
          </Link>
        ))}
        {extra}
      </div>
      {children}
    </div>
  );
}
