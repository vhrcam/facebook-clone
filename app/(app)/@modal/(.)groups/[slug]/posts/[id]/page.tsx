import { Suspense } from "react";
import { PostModalLoading } from "@/components/feed/PostDetail";
import { PostView } from "@/components/feed/PostView";

export default function GroupPostModalPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  return (
    <Suspense fallback={<PostModalLoading />}>
      <PostView params={params} modal />
    </Suspense>
  );
}
