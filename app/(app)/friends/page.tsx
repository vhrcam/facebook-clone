import { Suspense } from "react";
import { GridSkeleton, RequestsSection, SuggestionsSection } from "@/components/friends/sections";

export default function FriendsHome() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<GridSkeleton />}>
        <RequestsSection limit={10} more />
      </Suspense>
      <div className="border-t border-divider" />
      <Suspense fallback={<GridSkeleton />}>
        <SuggestionsSection limit={20} more />
      </Suspense>
    </div>
  );
}
