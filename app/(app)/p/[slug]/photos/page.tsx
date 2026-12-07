import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { loadPage } from "@/components/pages/load";
import { pagePhotos } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };

async function Content({ params }: Props) {
  const { page } = await loadPage((await params).slug);
  const photos = await pagePhotos(page.id, 90);
  return (
    <div className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">Photos</h2>
      {photos.length ? (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {photos.map((p) => (
            <Link key={p.id} href={`/photo/${p.id}`} className="relative aspect-square overflow-hidden rounded-lg bg-btn">
              <Image src={p.url} alt="" fill sizes="(min-width: 1024px) 220px, 33vw" className="object-cover" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[15px] text-muted">No photos to show</p>
      )}
    </div>
  );
}

export default function PagePhotos({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-[300px] rounded-lg bg-card shadow-card" />}>
      <Content params={params} />
    </Suspense>
  );
}
