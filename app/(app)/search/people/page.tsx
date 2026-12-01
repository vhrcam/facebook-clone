import { Suspense } from "react";
import { PeopleResults, ResultsSkeleton } from "@/components/search/PeopleResults";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  return <PeopleResults q={((await searchParams).q ?? "").trim()} />;
}

export default function PeopleSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
