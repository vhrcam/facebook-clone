"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ConversationSkeleton } from "./ConversationView";

export function WideRedirect({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) router.replace(href);
  }, [href, router]);
  return <ConversationSkeleton />;
}
