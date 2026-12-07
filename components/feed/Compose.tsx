"use client";

import { useEffect, useState } from "react";
import { CreatePost, type Start } from "./CreatePost";

export function Compose() {
  const [open, setOpen] = useState<Start | null>(null);

  useEffect(() => {
    const show = (e: Event) => setOpen((e as CustomEvent<{ start?: Start } | null>).detail?.start ?? "text");
    window.addEventListener("fb:compose", show);
    return () => window.removeEventListener("fb:compose", show);
  }, []);

  return open ? <CreatePost start={open} onClose={() => setOpen(null)} /> : null;
}
