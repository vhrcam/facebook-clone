import { Suspense } from "react";
import { PageResults } from "@/components/pages/PageResults";
import { ResultsSkeleton } from "@/components/search/PeopleResults";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  return <PageResults q={((await searchParams).q ?? "").trim()} />;
}

export default function PageSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
