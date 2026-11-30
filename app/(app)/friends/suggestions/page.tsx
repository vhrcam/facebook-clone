import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton, SuggestionsSection } from "@/components/friends/sections";

export const metadata: Metadata = { title: "Suggestions" };

export default function SuggestionsPage() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <SuggestionsSection />
    </Suspense>
  );
}
