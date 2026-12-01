"use client";

import { useState, useTransition } from "react";
import { setDefaultAudience } from "@/app/(app)/settings/posts/actions";
import { AudienceFriendsIcon, GlobeIcon, LockIcon } from "@/components/icons";

const OPTIONS = [
  ["public", "Public", "Anyone on or off Facebook", <GlobeIcon key="g" width={20} height={20} />],
  ["friends", "Friends", "Your friends on Facebook", <AudienceFriendsIcon key="f" width={20} height={20} />],
  ["only_me", "Only me", "Only you can see it", <LockIcon key="l" width={20} height={20} />],
] as const;

export function AudienceChoice({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const [, start] = useTransition();
  return (
    <div className="py-1">
      {OPTIONS.map(([key, label, sub, icon]) => (
        <label key={key} className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-hover">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-btn text-text">{icon}</span>
          <span className="flex-1">
            <span className="block text-[17px] font-semibold">{label}</span>
            <span className="block text-[15px] text-muted">{sub}</span>
          </span>
          <input
            type="radio"
            name="audience"
            checked={value === key}
            onChange={() => {
              setValue(key);
              start(() => setDefaultAudience(key));
            }}
            className="h-5 w-5 accent-blue"
          />
        </label>
      ))}
    </div>
  );
}
