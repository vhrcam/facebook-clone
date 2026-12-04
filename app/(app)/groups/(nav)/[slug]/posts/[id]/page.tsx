import { Suspense } from "react";
import { PostSkeleton } from "@/components/feed/FeedList";
import { PostView } from "@/components/feed/PostView";

export default function GroupPostPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  return (
    <div className="mx-auto w-full max-w-[680px]">
      <Suspense fallback={<PostSkeleton />}>
        <PostView params={params} />
      </Suspense>
    </div>
  );
}
