"use client";

import { useEffect, useState } from "react";
import { CreatePost } from "./CreatePost";

export function Compose() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("fb:compose", show);
    return () => window.removeEventListener("fb:compose", show);
  }, []);

  return open ? <CreatePost onClose={() => setOpen(false)} /> : null;
}
