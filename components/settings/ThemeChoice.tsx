"use client";

import { useState } from "react";
import { applyTheme } from "@/components/shell/AccountMenu";
import { setTheme } from "@/components/shell/actions";

const OPTIONS = [
  ["light", "Off", null],
  ["dark", "On", null],
  ["auto", "Automatic", "We'll automatically adjust the display based on your device's system settings."],
] as const;

export function ThemeChoice({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="py-1">
      {OPTIONS.map(([key, label, sub]) => (
        <label key={key} className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-hover">
          <span className="flex-1">
            <span className="block text-[17px] font-semibold">{label}</span>
            {sub && <span className="block text-[15px] text-muted">{sub}</span>}
          </span>
          <input
            type="radio"
            name="theme"
            checked={value === key}
            onChange={() => {
              setValue(key);
              applyTheme(key);
              setTheme(key);
            }}
            className="h-5 w-5 accent-blue"
          />
        </label>
      ))}
    </div>
  );
}
