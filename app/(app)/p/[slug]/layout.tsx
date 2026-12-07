import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { PageHeader, PageHeaderFallback } from "@/components/pages/PageHeader";
import { pageName } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }>; children: ReactNode };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await pageName(decodeURIComponent((await params).slug));
  return { title: name ?? "Content not found" };
}

async function Header({ params }: { params: Props["params"] }) {
  return <PageHeader slug={(await params).slug} />;
}

export default function PageLayout({ params, children }: Props) {
  return (
    <div className="min-h-[calc(100vh-56px)]">
      <Suspense fallback={<PageHeaderFallback />}>
        <Header params={params} />
      </Suspense>
      <div className="mx-auto max-w-[1190px] px-4 py-4">{children}</div>
    </div>
  );
}
