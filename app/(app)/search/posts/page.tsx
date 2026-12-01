import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  return <Feed source={{ kind: "search", q: ((await searchParams).q ?? "").trim() }} />;
}

export default function PostsSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
