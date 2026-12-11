"use client";

import { useState, useTransition } from "react";
import { saveMemoryNotifications } from "@/app/(app)/memories/actions";

const OPTIONS = [
  [true, "All memories", "We'll let you know when you have memories from this day to look back on."],
  [false, "None", "You won't get notifications about memories."],
] as const;

export function MemoryNotifications({ initial }: { initial: boolean }) {
  const [value, setValue] = useState(initial);
  const [, start] = useTransition();
  return (
    <div className="py-1">
      {OPTIONS.map(([on, label, sub]) => (
        <label key={label} className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-hover">
          <span className="flex-1">
            <span className="block text-[17px] font-semibold">{label}</span>
            <span className="block text-[15px] text-muted">{sub}</span>
          </span>
          <input
            type="radio"
            name="memory-notifications"
            checked={value === on}
            onChange={() => {
              setValue(on);
              start(() => saveMemoryNotifications(on));
            }}
            className="h-5 w-5 accent-blue"
          />
        </label>
      ))}
    </div>
  );
}
