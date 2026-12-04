import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { GroupHeader, GroupHeaderFallback } from "@/components/groups/GroupHeader";
import { groupName } from "@/lib/groups";

type Props = { params: Promise<{ slug: string }>; children: ReactNode };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await groupName(decodeURIComponent((await params).slug));
  return { title: name ?? "Content not found" };
}

async function Header({ params }: { params: Props["params"] }) {
  return <GroupHeader slug={(await params).slug} />;
}

export default function GroupLayout({ params, children }: Props) {
  return (
    <div className="min-h-[calc(100vh-56px)]">
      <Suspense fallback={<GroupHeaderFallback />}>
        <Header params={params} />
      </Suspense>
      <div className="mx-auto max-w-[1190px] px-4 py-4">{children}</div>
    </div>
  );
}
