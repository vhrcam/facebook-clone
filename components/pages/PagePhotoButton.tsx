"use client";

import { useRef, useState, useTransition } from "react";
import { changePagePhoto } from "@/app/(app)/pages/actions";
import { CameraIcon, CloseIcon } from "@/components/icons";

export function PagePhotoButton({ pageId, kind, label, className }: { pageId: string; kind: "avatar" | "cover"; label?: string; className: string }) {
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
          start(async () => setError(await changePagePhoto(pageId, kind, form)));
        }}
      />
      <button
        type="button"
        disabled={pending}
        aria-label={label ?? "Update Page picture"}
        onClick={() => input.current?.click()}
        className={`flex items-center justify-center gap-1.5 font-semibold disabled:opacity-60 ${className}`}
      >
        <CameraIcon width={label ? 16 : 20} height={label ? 16 : 20} />
        {label && <span className="hidden sm:inline">{pending ? "Uploading..." : label}</span>}
      </button>
      {error && (
        <div role="alert" className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-lg bg-card px-4 py-3 text-[15px] shadow-menu">
          <span className="text-red">{error}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setError(null)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-hover">
            <CloseIcon width={14} height={14} />
          </button>
        </div>
      )}
    </>
  );
}
