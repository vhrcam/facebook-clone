import type { ReactNode } from "react";
import { LiveProvider } from "@/components/live/LiveProvider";

export default function PhotoLayout({ children }: { children: ReactNode }) {
  return <LiveProvider>{children}</LiveProvider>;
}
