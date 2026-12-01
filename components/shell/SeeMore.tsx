"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "@/components/icons";

export function SeeMore({ children, className }: { children: ReactNode; className: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && children}
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={className}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-btn">
          <ChevronDown width={20} height={20} className={open ? "rotate-180" : ""} />
        </span>
        {open ? "See less" : "See more"}
      </button>
    </>
  );
}
