import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { loadProfile } from "@/components/profile/data";
import { card } from "@/components/profile/IntroCards";
import { profilePhotos } from "@/lib/posts";

type Props = { params: Promise<{ username: string }> };

async function Photos({ params }: Props) {
  const { viewer, profile } = await loadProfile((await params).username);
  const photos = (await profilePhotos(profile.id, viewer.id, 120));
  return (
    <section className={card}>
      <h2 className="mb-3 text-[20px] font-bold">Photos</h2>
      <div className="mb-4 border-b border-divider">
        <span className="inline-block border-b-[3px] border-blue px-4 pb-3 text-[15px] font-semibold text-link">
          {viewer.id === profile.id ? "Your photos" : `Photos of ${profile.firstName}`}
        </span>
      </div>
      {photos.length ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {photos.map((p) => (
            <Link
              key={p.id}
              href={`/photo/${p.id}`}
              scroll={false}
              className="relative aspect-square overflow-hidden rounded-lg bg-btn"
            >
              <Image src={p.url} alt="" fill sizes="200px" className="object-cover hover:brightness-95" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[17px] text-muted">No photos to show</p>
      )}
    </section>
  );
}

export default function PhotosPage({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <Photos params={params} />
    </Suspense>
  );
}
