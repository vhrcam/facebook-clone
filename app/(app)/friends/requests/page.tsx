import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton, RequestsSection } from "@/components/friends/sections";

export const metadata: Metadata = { title: "Friend requests" };

export default function RequestsPage() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <RequestsSection />
    </Suspense>
  );
}
