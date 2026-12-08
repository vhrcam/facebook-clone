import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { CollectionNav } from "@/components/feed/Collections";
import { collections } from "@/lib/collections";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Saved" };

async function MyCollections() {
  const me = await currentUser();
  return <CollectionNav collections={await collections(me.id)} />;
}

export default function SavedLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <h1 className="px-4 pt-5 pb-3 text-2xl font-bold">Saved</h1>
        <Suspense fallback={null}>
          <MyCollections />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[740px]">{children}</div>
      </main>
    </div>
  );
}
