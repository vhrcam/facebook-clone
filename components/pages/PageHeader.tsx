import Image from "next/image";
import Link from "next/link";
import { followersText } from "./format";
import { FlagIcon } from "./icons";
import { loadPage } from "./load";
import { PageActions } from "./PageActions";
import { PageAvatar } from "./PageAvatar";
import { PagePhotoButton } from "./PagePhotoButton";
import { PageTabs } from "./PageTabs";
import type { Page } from "@/lib/pages";

export const editableOf = (p: Page) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  category: p.category,
  bio: p.bio,
  website: p.website,
  phone: p.phone,
  email: p.email,
  address: p.address,
  hours: p.hours,
  price: p.price,
});

export async function PageHeader({ slug }: { slug: string }) {
  const { page } = await loadPage(slug);
  const { avatar, cover, own, following, followers } = page;
  return (
    <div className="relative bg-card shadow-card">
      {cover && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden" aria-hidden>
          <Image src={cover} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-50 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
        </div>
      )}
      <div className="relative mx-auto max-w-[1250px]">
        <div className="relative aspect-[1250/332] w-full overflow-hidden rounded-b-lg bg-[linear-gradient(135deg,#e7f3ff,#dbe7f6)]">
          {cover && <Image src={cover} alt={`${page.name}'s cover photo`} fill sizes="1250px" priority className="object-cover" />}
          {own && (
            <PagePhotoButton
              pageId={page.id}
              kind="cover"
              label={cover ? "Edit cover photo" : "Add cover photo"}
              className="absolute bottom-4 right-4 h-9 rounded-md bg-card px-3 text-[15px] text-text shadow-card hover:bg-hover"
            />
          )}
        </div>
        <div className="mx-auto max-w-[1190px] px-4">
          <div className="flex flex-col items-center gap-4 pb-6 pt-8 md:flex-row md:items-start md:gap-6">
            <div className="relative shrink-0">
              <PageAvatar page={{ name: page.name, avatar }} size={168} className="ring-4 ring-card" />
              {own && <PagePhotoButton pageId={page.id} kind="avatar" className="absolute bottom-2 right-1 h-9 w-9 rounded-full bg-btn text-text hover:bg-press" />}
            </div>
            <div className="min-w-0 flex-1 text-center md:pt-9 md:text-left">
              <h1 className="text-[32px] font-bold leading-tight">{page.name}</h1>
              <p className="mt-1 text-[15px] font-semibold text-muted">
                <Link href={`/p/${page.slug}/followers`} className="hover:underline">
                  {followersText(followers)}
                </Link>
              </p>
              <p className="mt-1 flex items-center justify-center gap-1 text-[15px] text-muted md:justify-start">
                <FlagIcon width={14} height={14} />
                {page.category}
              </p>
            </div>
            <div className="md:pt-12">
              <PageActions page={{ ...editableOf(page), own, following }} />
            </div>
          </div>
          <div className="border-t border-divider" />
          <PageTabs slug={page.slug} />
        </div>
      </div>
    </div>
  );
}

export function PageHeaderFallback() {
  return (
    <div className="bg-card shadow-card">
      <div className="mx-auto aspect-[1250/332] max-w-[1250px] rounded-b-lg bg-btn" />
      <div className="mx-auto flex max-w-[1190px] items-center gap-6 px-4 pb-6 pt-8">
        <span className="h-[168px] w-[168px] rounded-full bg-btn" />
        <div className="space-y-3">
          <span className="block h-7 w-64 rounded-full bg-btn" />
          <span className="block h-4 w-32 rounded-full bg-btn" />
        </div>
      </div>
      <div className="h-[60px]" />
    </div>
  );
}
