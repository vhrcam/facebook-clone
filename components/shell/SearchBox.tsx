"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { GroupThumb } from "@/components/groups/GroupsNav";
import { ChevronLeft, ClockIcon, CloseIcon, SearchIcon } from "@/components/icons";
import { PageAvatar } from "@/components/pages/PageAvatar";
import { BRAND } from "@/lib/brand";
import type { Hit, Recent } from "@/lib/search";
import { forget, getRecent, remember, typeahead } from "./search-actions";
import { useDismiss } from "./useDismiss";

type Row = { key: string; go: () => void; node: React.ReactNode };

export const hrefOf = (hit: Hit) => (hit.kind === "page" ? `/p/${hit.slug}` : hit.kind === "group" ? `/groups/${hit.slug}` : `/${hit.username}`);

export function Thumb({ hit }: { hit: Hit }) {
  if (hit.kind === "page") return <PageAvatar page={hit} size={36} />;
  if (hit.kind === "group") return <GroupThumb cover={hit.cover} name={hit.name} size={36} />;
  return <Avatar user={hit} size={36} />;
}

export function SearchPlaceholder() {
  return (
    <div className="ml-2">
      <span className="hidden h-10 w-[240px] items-center gap-2 rounded-full bg-input px-3 text-[15px] text-muted xl:flex">
        <SearchIcon width={16} height={16} />
        Search {BRAND}
      </span>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-input text-muted xl:hidden">
        <SearchIcon width={18} height={18} />
      </span>
    </div>
  );
}

export function SearchBox({ username }: { username: string }) {
  const router = useRouter();
  const compact = usePathname().startsWith("/messages");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<Recent[] | null>(null);
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
  }, []);
  useDismiss(ref, open, close);

  useEffect(() => {
    if (!open || !q.trim()) return;
    const id = setTimeout(() => typeahead(q).then(setHits), 150);
    return () => clearTimeout(id);
  }, [q, open]);

  const openBox = () => {
    setOpen(true);
    getRecent().then(setRecent);
  };

  const search = (text: string) => {
    if (!text.trim()) return;
    remember({ query: text });
    close();
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(`/search/top?q=${encodeURIComponent(text.trim())}`);
  };

  const visit = (hit: Hit) => {
    remember(hit.kind === "person" ? { targetId: hit.id } : hit.kind === "page" ? { pageId: hit.id } : { groupId: hit.id });
    close();
    setQ("");
    router.push(hrefOf(hit));
  };

  const typing = q.trim().length > 0;
  const rows: Row[] = typing
    ? [
        {
          key: "query",
          go: () => search(q),
          node: (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">
                <SearchIcon width={16} height={16} />
              </span>
              <span className="text-[15px] font-medium">{q}</span>
            </>
          ),
        },
        ...hits.map((hit) => ({
          key: hit.id,
          go: () => visit(hit),
          node: (
            <>
              <Thumb hit={hit} />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-medium">{hit.name}</span>
                {hit.detail && <span className="block truncate text-[13px] text-muted">{hit.detail}</span>}
              </span>
            </>
          ),
        })),
        {
          key: "all",
          go: () => search(q),
          node: (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-blue text-white">
                <SearchIcon width={16} height={16} />
              </span>
              <span className="text-[15px] font-medium text-link">Search for {q}</span>
            </>
          ),
        },
      ]
    : (recent ?? []).map((r) => ({
        key: r.id,
        go: () => (r.hit ? visit(r.hit) : search(r.query ?? "")),
        node: (
          <>
            {r.hit ? (
              <Thumb hit={r.hit} />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-muted">
                <ClockIcon width={18} height={18} />
              </span>
            )}
            <span className="flex-1 truncate text-[15px] font-medium">{r.hit?.name ?? r.query}</span>
            <button
              aria-label="Remove"
              onClick={(e) => {
                e.stopPropagation();
                setRecent((list) => list?.filter((x) => x.id !== r.id) ?? null);
                forget(r.id);
              }}
              className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-press"
            >
              <CloseIcon width={12} height={12} />
            </button>
          </>
        ),
      }));

  return (
    <div ref={ref} className={open ? "fixed left-0 top-0 z-50 w-[320px] rounded-br-lg bg-card pb-2 shadow-menu" : "ml-2"}>
      <div className={`flex items-center gap-1 ${open ? "h-14 px-2" : ""}`}>
        {open && (
          <button onClick={close} aria-label="Close search" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-hover">
            <ChevronLeft width={22} height={22} />
          </button>
        )}
        <label className={`h-10 items-center gap-2 rounded-full bg-input px-3 ${open ? "flex flex-1" : compact ? "hidden" : "hidden w-[240px] xl:flex"}`}>
          {!open && <SearchIcon width={16} height={16} className="text-muted" />}
          <input
            ref={input}
            value={q}
            onFocus={openBox}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(-1);
              if (!e.target.value.trim()) setHits([]);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(rows.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(-1, i - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (active >= 0 && rows[active]) rows[active].go();
                else search(q);
              }
            }}
            placeholder={`Search ${BRAND}`}
            role="combobox"
            aria-expanded={open}
            aria-controls="search-results"
            className="w-full bg-transparent text-[15px] text-text outline-none placeholder:text-muted"
          />
        </label>
        {!open && (
          <button onClick={() => {
              openBox();
              setTimeout(() => input.current?.focus());
            }} aria-label="Search" className={`grid h-10 w-10 place-items-center rounded-full bg-input text-muted ${compact ? "" : "xl:hidden"}`}>
            <SearchIcon width={18} height={18} />
          </button>
        )}
      </div>
      {open && (
        <div className="px-2">
          {!typing && (
            <div className="flex items-center justify-between px-2 py-1">
              <h3 className="text-[17px] font-semibold">Recent</h3>
              <Link href={`/${username}/allactivity?category_key=SEARCH`} onClick={close} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
                Edit
              </Link>
            </div>
          )}
          {!typing && recent?.length === 0 && <p className="px-2 py-6 text-center text-[15px] text-muted">No recent searches</p>}
          <ul id="search-results" role="listbox">
            {rows.map((row, i) => (
              <li key={row.key} role="option" aria-selected={i === active}>
                <div
                  onClick={row.go}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 ${i === active ? "bg-hover" : ""}`}
                >
                  {row.node}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
