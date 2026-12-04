import type { Metadata } from "next";
import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";

export const metadata: Metadata = { title: "Groups" };

export default function GroupsFeed() {
  return (
    <div className="mx-auto max-w-[680px] px-2 py-4 sm:px-4">
      <h2 className="mb-3 px-2 text-[17px] font-semibold text-muted">Recent activity</h2>
      <Suspense fallback={<FeedSkeleton />}>
        <Feed source={{ kind: "groups" }} />
      </Suspense>
    </div>
  );
}
