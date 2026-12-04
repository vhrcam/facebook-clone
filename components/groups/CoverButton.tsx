"use client";

import { useRef, useState, useTransition } from "react";
import { changeGroupCover } from "@/app/(app)/groups/actions";
import { CameraIcon } from "@/components/icons";

export function CoverButton({ groupId, label }: { groupId: string; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const form = new FormData();
          form.set("photo", file);
          start(async () => setError(await changeGroupCover(groupId, form)));
        }}
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => input.current?.click()}
        className="absolute bottom-4 right-4 flex h-9 items-center gap-1.5 rounded-md bg-card px-3 text-[15px] font-semibold text-text shadow-card hover:bg-hover disabled:opacity-60"
      >
        <CameraIcon width={16} height={16} />
        {pending ? "Uploading..." : label}
      </button>
      {error && <p className="absolute bottom-16 right-4 rounded-md bg-card px-3 py-2 text-[13px] text-red shadow-card">{error}</p>}
    </>
  );
}
