import { Suspense } from "react";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { LiveNow } from "@/components/livevideo/LiveNow";

export default function WatchLive() {
  return (
    <div className="mx-auto max-w-[750px] px-2 py-4 sm:px-4">
      <Suspense fallback={<FeedSkeleton />}>
        <LiveNow />
      </Suspense>
    </div>
  );
}
