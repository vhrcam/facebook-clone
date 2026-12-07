import { Suspense } from "react";
import { AboutCard } from "@/components/pages/PageInfo";
import { loadPage } from "@/components/pages/load";

type Props = { params: Promise<{ slug: string }> };

async function Content({ params }: Props) {
  const { page } = await loadPage((await params).slug);
  return <AboutCard page={page} />;
}

export default function PageAbout({ params }: Props) {
  return (
    <div className="mx-auto max-w-[876px]">
      <Suspense fallback={<div className="h-[300px] rounded-lg bg-card shadow-card" />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}
