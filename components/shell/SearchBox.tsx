"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search/top?q=${encodeURIComponent(q.trim())}`);
      }}
      className="ml-2"
    >
      <label className="hidden h-10 w-[240px] items-center gap-2 rounded-full bg-input px-3 xl:flex">
        <SearchIcon width={16} height={16} className="text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${BRAND}`}
          className="w-full bg-transparent text-[15px] text-text outline-none placeholder:text-muted"
        />
      </label>
      <button type="submit" aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full bg-input text-muted xl:hidden">
        <SearchIcon width={18} height={18} />
      </button>
    </form>
  );
}
