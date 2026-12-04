import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";

export default function Watch() {
  return (
    <div className="mx-auto max-w-[750px] px-2 py-4 sm:px-4">
      <Suspense fallback={<FeedSkeleton />}>
        <Feed source={{ kind: "videos" }} />
      </Suspense>
    </div>
  );
}
