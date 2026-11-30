import type { Metadata } from "next";
import { Suspense } from "react";
import { MeProvider } from "@/components/feed/me";
import { SavedList } from "@/components/feed/SavedList";
import { BookmarkIcon, PlusIcon } from "@/components/icons";
import { savedPosts } from "@/lib/posts";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Saved" };

async function Saved() {
  const me = await currentUser();
  const items = await savedPosts(me.id);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <SavedList items={items} />
    </MeProvider>
  );
}

function Loading() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex animate-pulse gap-4 rounded-lg bg-card p-4 shadow-card">
          <div className="h-[144px] w-[144px] rounded-lg bg-btn" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="h-3 w-2/3 rounded-full bg-btn" />
            <div className="h-3 w-1/3 rounded-full bg-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SavedPage() {
  return (
    <div className="flex min-h-[calc(100vh-56px)]">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[360px] shrink-0 overflow-y-auto bg-card shadow-[1px_0_2px_var(--shadow)] md:block">
        <h1 className="px-4 pt-5 pb-3 text-2xl font-bold">Saved</h1>
        <div className="px-2">
          <div className="flex items-center gap-3 rounded-lg bg-hover p-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-blue text-white">
              <BookmarkIcon width={18} height={18} />
            </span>
            <span className="text-[15px] font-semibold">Saved items</span>
          </div>
        </div>
        <div className="mx-4 my-3 border-t border-line" />
        <div className="px-4 text-[17px] font-semibold">My collections</div>
        <div className="px-4 pt-3">
          <button type="button" className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:opacity-90">
            <PlusIcon width={16} height={16} />
            Create new collection
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[740px]">
          <h2 className="mb-3 text-[17px] font-bold">All</h2>
          <Suspense fallback={<Loading />}>
            <Saved />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
