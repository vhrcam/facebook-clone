import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { GroupResults } from "@/components/groups/GroupResults";
import { PageResults } from "@/components/pages/PageResults";
import { PeopleResults, ResultsSkeleton } from "@/components/search/PeopleResults";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  return (
    <>
      <Suspense fallback={<ResultsSkeleton />}>
        <PeopleResults q={q} limit={5} seeAll />
      </Suspense>
      <Suspense fallback={<ResultsSkeleton />}>
        <GroupResults q={q} limit={3} seeAll />
      </Suspense>
      <Suspense fallback={<ResultsSkeleton />}>
        <PageResults q={q} limit={3} seeAll />
      </Suspense>
      <Suspense fallback={<FeedSkeleton />}>
        <Feed source={{ kind: "search", q }} />
      </Suspense>
    </>
  );
}

export default function TopResults({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
