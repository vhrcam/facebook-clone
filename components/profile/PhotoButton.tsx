"use client";

import { useRef, useTransition } from "react";
import { changeProfilePhoto } from "@/app/(app)/[username]/actions";
import { CameraIcon } from "@/components/icons";

export function PhotoButton({ kind, className, label }: { kind: "avatar" | "cover"; className?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={kind === "avatar" ? "Update profile picture" : "Edit cover photo"}
        onClick={() => input.current?.click()}
        className={`${label ? "flex items-center gap-1.5" : "grid place-items-center"} rounded-full bg-btn font-semibold text-text hover:bg-press disabled:opacity-60 ${className ?? ""}`}
      >
        <CameraIcon width={20} height={20} />
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const form = new FormData();
          form.set("photo", file);
          start(() => changeProfilePhoto(kind, form));
          e.target.value = "";
        }}
      />
    </>
  );
}
