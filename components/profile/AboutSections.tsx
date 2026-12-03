"use client";

import { useState, type ReactNode } from "react";

export type AboutItem = { key: string; icon: ReactNode; title: ReactNode; sub?: string };
export type AboutSection = { title: string; items: AboutItem[]; empty: string };

export function AboutSections({ sections }: { sections: AboutSection[] }) {
  const [open, setOpen] = useState(sections[0].title);
  const section = sections.find((s) => s.title === open) ?? sections[0];
  return (
    <>
      <nav className="border-b border-divider p-2 md:w-[300px] md:border-b-0 md:border-r">
        <h2 className="px-2 py-3 text-[20px] font-bold">About</h2>
        {sections.map(({ title }) => (
          <button
            key={title}
            onClick={() => setOpen(title)}
            aria-current={title === open}
            className={`block w-full rounded-md px-2 py-2 text-left text-[15px] font-semibold ${title === open ? "bg-blue-wash text-link" : "text-muted hover:bg-hover"}`}
          >
            {title}
          </button>
        ))}
      </nav>
      <ul className="min-h-[260px] flex-1 p-6">
        {section.items.map((item) => (
          <li key={item.key} className="flex items-start gap-3 py-2">
            <span className="mt-0.5 text-muted">{item.icon}</span>
            <span className="text-[15px]">
              {item.title}
              {item.sub && <span className="block text-[13px] text-muted">{item.sub}</span>}
            </span>
          </li>
        ))}
        {!section.items.length && <li className="py-2 text-[15px] text-muted">{section.empty}</li>}
      </ul>
    </>
  );
}
