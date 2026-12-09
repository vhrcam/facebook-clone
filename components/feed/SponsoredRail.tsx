import Image from "next/image";
import { adsFor } from "@/lib/ads";
import { currentUser } from "@/lib/session";
import { AdOpener } from "./AdExperience";

export async function SponsoredRail() {
  const me = await currentUser();
  const ads = await adsFor(me.id, 2);
  if (!ads.length) return null;
  return (
    <section aria-label="Sponsored" className="pb-1">
      <h3 className="px-2 pb-2 text-[17px] font-semibold text-muted">Sponsored</h3>
      {ads.map((ad) => (
        <AdOpener key={ad.id} ad={ad} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
          {ad.image && (
            <span className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-wash">
              <Image src={ad.image} alt="" fill sizes="120px" className="object-cover" />
            </span>
          )}
          <span className="min-w-0">
            <span className="line-clamp-2 block text-[15px] leading-5 font-semibold">{ad.headline}</span>
            <span className="block truncate text-[13px] text-muted">{ad.domain}</span>
          </span>
        </AdOpener>
      ))}
      <div className="mx-2 mt-3 mb-1 border-t border-divider" />
    </section>
  );
}
