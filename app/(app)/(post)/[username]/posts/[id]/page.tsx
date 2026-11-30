import { Suspense } from "react";
import { PostSkeleton } from "@/components/feed/FeedList";
import { PostView } from "@/components/feed/PostView";

export default function PostPage({ params }: { params: Promise<{ username: string; id: string }> }) {
  return (
    <main className="mx-auto w-full max-w-[680px] px-2 py-4">
      <Suspense fallback={<PostSkeleton />}>
        <PostView params={params} />
      </Suspense>
    </main>
  );
}
