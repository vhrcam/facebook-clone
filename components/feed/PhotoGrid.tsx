import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Photo } from "@/lib/posts";

const SIZES = "(max-width: 700px) 100vw, 680px";

type TileProps = { photo: Photo; href?: string; className?: string; more?: number; style?: CSSProperties };

function Tile({ photo, href, className, more, style }: TileProps) {
  const cls = `relative block overflow-hidden bg-wash ${className ?? ""}`;
  const inner = (
    <>
      {href ? (
        <Image src={photo.url} alt="" fill sizes={SIZES} className="object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {!!more && <span className="absolute inset-0 grid place-items-center bg-black/40 text-[32px] font-semibold text-white">+{more}</span>}
    </>
  );
  return href ? (
    <Link href={href} scroll={false} style={style} className={cls}>
      {inner}
    </Link>
  ) : (
    <div style={style} className={cls}>
      {inner}
    </div>
  );
}

export function PhotoGrid({ photos, href }: { photos: Photo[]; href?: string }) {
  const [a, b, c, d, e] = photos;
  const wide = (p: Photo) => p.width > p.height * 1.1;

  if (photos.length === 1) {
    return <Tile photo={a} href={href} className="w-full" style={{ aspectRatio: Math.min(2, Math.max(0.8, a.width / a.height)) }} />;
  }

  if (photos.length === 2) {
    const stacked = wide(a) && wide(b);
    return (
      <div className={`grid gap-1 ${stacked ? "aspect-[1/1] grid-rows-2" : "aspect-[8/5] grid-cols-2"}`}>
        <Tile photo={a} href={href} />
        <Tile photo={b} href={href} />
      </div>
    );
  }

  if (photos.length === 3) {
    return (
      <div className={`grid aspect-square gap-1 ${wide(a) ? "grid-cols-2 grid-rows-[3fr_2fr]" : "grid-cols-[3fr_2fr] grid-rows-2"}`}>
        <Tile photo={a} href={href} className={wide(a) ? "col-span-2" : "row-span-2"} />
        <Tile photo={b} href={href} />
        <Tile photo={c} href={href} />
      </div>
    );
  }

  if (photos.length === 4) {
    return (
      <div className="grid aspect-square grid-cols-2 grid-rows-2 gap-1">
        {[a, b, c, d].map((p) => (
          <Tile key={p.id} photo={p} href={href} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid aspect-[6/5] grid-cols-6 grid-rows-[3fr_2fr] gap-1">
      <Tile photo={a} href={href} className="col-span-3" />
      <Tile photo={b} href={href} className="col-span-3" />
      <Tile photo={c} href={href} className="col-span-2" />
      <Tile photo={d} href={href} className="col-span-2" />
      <Tile photo={e} href={href} className="col-span-2" more={photos.length - 5} />
    </div>
  );
}
