import { Suspense } from "react";
import { GroupResults } from "@/components/groups/GroupResults";
import { ResultsSkeleton } from "@/components/search/PeopleResults";

type Props = { searchParams: Promise<{ q?: string }> };

async function Results({ searchParams }: Props) {
  return <GroupResults q={((await searchParams).q ?? "").trim()} />;
}

export default function GroupSearch({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
