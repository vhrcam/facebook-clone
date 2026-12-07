import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ClockIcon, PinIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import type { Page } from "@/lib/pages";
import { FlagIcon, InfoIcon, LinkIcon, MailIcon, PhoneIcon, PriceIcon } from "./icons";
import { EditPageButton } from "./PageActions";
import { editableOf } from "./PageHeader";

const websiteHref = (w: string) => (/^https?:\/\//i.test(w) ? w : `https://${w}`);
const editWide = "flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-btn text-[15px] font-semibold text-text hover:bg-press";

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-[15px]">
      <span className="mt-px shrink-0 text-muted">{icon}</span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

function DetailRows({ page }: { page: Page }) {
  return (
    <>
      <Row icon={<FlagIcon width={20} height={20} />}>
        <b className="font-semibold">Page</b> · {page.category}
      </Row>
      {page.address && <Row icon={<PinIcon width={20} height={20} />}>{page.address}</Row>}
      {page.phone && <Row icon={<PhoneIcon />}>{page.phone}</Row>}
      {page.email && (
        <Row icon={<MailIcon />}>
          <a href={`mailto:${page.email}`} className="text-link hover:underline">
            {page.email}
          </a>
        </Row>
      )}
      {page.website && (
        <Row icon={<LinkIcon />}>
          <a href={websiteHref(page.website)} target="_blank" rel="noreferrer" className="text-link hover:underline">
            {page.website.replace(/^https?:\/\//i, "")}
          </a>
        </Row>
      )}
      {page.hours && <Row icon={<ClockIcon width={20} height={20} />}>{page.hours}</Row>}
      {page.price && <Row icon={<PriceIcon />}>Price range · {page.price}</Row>}
    </>
  );
}

export function IntroCard({ page }: { page: Page }) {
  return (
    <div className="rounded-lg bg-card p-4 shadow-card">
      <h2 className="text-[20px] font-bold">Intro</h2>
      {page.bio && <p className="mt-3 whitespace-pre-line text-center text-[15px]">{page.bio}</p>}
      {page.own && !page.bio && <EditPageButton page={editableOf(page)} label="Add bio" className={`${editWide} mt-3`} />}
      <ul className="mt-4 space-y-3">
        <DetailRows page={page} />
      </ul>
      {page.own && <EditPageButton page={editableOf(page)} label="Edit details" className={`${editWide} mt-4`} />}
    </div>
  );
}

export function PhotosCard({ slug, photos }: { slug: string; photos: { id: string; url: string }[] }) {
  return (
    <div className="rounded-lg bg-card p-4 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-bold">Photos</h2>
        <Link href={`/p/${slug}/photos`} className="rounded-md px-2 py-1 text-[15px] text-link hover:bg-hover">
          See all photos
        </Link>
      </div>
      {photos.length ? (
        <div className="mt-3 grid grid-cols-3 gap-1 overflow-hidden rounded-lg">
          {photos.map((p) => (
            <Link key={p.id} href={`/photo/${p.id}`} className="relative aspect-square bg-btn">
              <Image src={p.url} alt="" fill sizes="140px" className="object-cover" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-[15px] text-muted">No photos to show</p>
      )}
    </div>
  );
}

export function AboutCard({ page }: { page: Page }) {
  const created = new Date(page.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return (
    <div className="rounded-lg bg-card shadow-card">
      <div className="flex items-center justify-between p-4">
        <h2 className="text-[20px] font-bold">About</h2>
        {page.own && <EditPageButton page={editableOf(page)} label="Edit" />}
      </div>
      <section className="border-t border-divider p-4">
        <h3 className="mb-3 text-[17px] font-semibold">Overview</h3>
        {page.bio && <p className="mb-4 whitespace-pre-line text-[15px]">{page.bio}</p>}
        <ul className="space-y-3">
          <DetailRows page={page} />
        </ul>
      </section>
      <section className="border-t border-divider p-4">
        <h3 className="text-[17px] font-semibold">Page transparency</h3>
        <p className="mb-3 mt-1 text-[15px] text-muted">{BRAND} is showing information to help you better understand the purpose of a Page.</p>
        <ul>
          <Row icon={<InfoIcon />}>Page created – {created}</Row>
        </ul>
      </section>
    </div>
  );
}
