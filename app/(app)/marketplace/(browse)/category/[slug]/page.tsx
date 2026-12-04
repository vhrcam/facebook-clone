import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIES } from "@/components/marketplace/categories";
import { GridSkeleton, ListingGrid } from "@/components/marketplace/ListingGrid";
import { browseListings } from "@/lib/marketplace";
import { currentUser } from "@/lib/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  return { title: category ? `${category.label} | Marketplace` : "Marketplace" };
}

async function Listings({ params }: Props) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();
  const me = await currentUser();
  const listings = await browseListings({ category: slug, viewerId: me.id, limit: 120 });
  return (
    <>
      <h1 className="mb-3 text-[20px] font-bold">{category.label}</h1>
      <ListingGrid listings={listings} empty={`No ${category.label.toLowerCase()} listings near you right now.`} />
    </>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Listings params={params} />
    </Suspense>
  );
}
