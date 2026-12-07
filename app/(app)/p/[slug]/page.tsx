import { Suspense } from "react";
import { Composer } from "@/components/feed/Composer";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { IntroCard, PhotosCard } from "@/components/pages/PageInfo";
import { loadPage } from "@/components/pages/load";
import { pagePhotos } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };

async function Content({ params }: Props) {
  const { page } = await loadPage((await params).slug);
  const photos = await pagePhotos(page.id, 9);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
      <div className="space-y-4">
        <IntroCard page={page} />
        <PhotosCard slug={page.slug} photos={photos} />
      </div>
      <div className="space-y-4">
        <Suspense>
          <Composer pageId={page.id} />
        </Suspense>
        <div className="rounded-lg bg-card px-4 py-3 shadow-card">
          <h2 className="text-[20px] font-bold">Posts</h2>
        </div>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed source={{ kind: "page", pageId: page.id }} />
        </Suspense>
      </div>
    </div>
  );
}

export default function PagePosts({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-[300px] rounded-lg bg-card shadow-card" />}>
      <Content params={params} />
    </Suspense>
  );
}
