import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { NoResults } from "@/components/search/NoResults";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  if (!q) return <NoResults />;
  return <Feed source={{ kind: "search", q, media: "video" }} />;
}

export default function VideoSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
