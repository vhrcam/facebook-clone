import Image from "next/image";
import { FlagIcon } from "./icons";

export function PageAvatar({ page, size, className = "" }: { page: { name: string; avatar: string | null }; size: number; className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-btn text-muted ${className}`} style={{ width: size, height: size }}>
      {page.avatar ? (
        <Image src={page.avatar} alt={page.name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <FlagIcon width={Math.round(size / 2.4)} height={Math.round(size / 2.4)} />
      )}
    </span>
  );
}
