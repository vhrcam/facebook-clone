import { notFound } from "next/navigation";
import { Suspense } from "react";
import { card } from "@/components/profile/IntroCards";
import { EMPTY_SECTIONS, EmptySection, SECTIONS } from "@/components/profile/Sections";

type Props = { params: Promise<{ rest: string[] }> };

async function Section({ params }: Props) {
  const { rest } = await params;
  const slug = rest[0];
  if (rest.length !== 1 || !EMPTY_SECTIONS[slug]) notFound();
  const title = slug === "reels" ? "Reels" : (SECTIONS.find(([s]) => s === slug)?.[1] ?? "");
  return <EmptySection title={title} what={EMPTY_SECTIONS[slug]} />;
}

export default function ProfileSection({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-40`} />}>
      <Section params={params} />
    </Suspense>
  );
}
