"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "@/components/shell/useDismiss";

export type DropdownItem = { label: string; icon?: ReactNode; onSelect: () => void };

export function Dropdown({ button, label, className, items, align = "right" }: { button: ReactNode; label?: string; className: string; items: DropdownItem[]; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={className}>
        {button}
      </button>
      {open && (
        <div className={`animate-pop absolute top-11 z-30 min-w-[260px] rounded-lg bg-card p-2 shadow-menu ${align === "right" ? "right-0" : "left-0"}`}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-medium hover:bg-hover"
            >
              {item.icon && <span className="grid h-5 w-5 place-items-center">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
