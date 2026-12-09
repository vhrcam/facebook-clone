import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SearchHistory } from "@/components/search/SearchHistory";
import { searchHistory } from "@/lib/search";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Activity log" };

type Props = { params: Promise<{ username: string }> };

async function History({ params }: Props) {
  const [{ username }, me] = await Promise.all([params, currentUser()]);
  if (decodeURIComponent(username) !== me.username) notFound();
  const { items, now } = await searchHistory(me.id);
  return <SearchHistory initial={items} now={now} />;
}

export default function ActivityLog({ params }: Props) {
  return (
    <main className="mx-auto max-w-[680px] px-4 py-6">
      <h1 className="text-[24px] font-bold">Search history</h1>
      <p className="text-[15px] text-muted">Only you can see your search history.</p>
      <Suspense fallback={<div className="mt-4 h-40 rounded-lg bg-card shadow-card" />}>
        <History params={params} />
      </Suspense>
    </main>
  );
}
