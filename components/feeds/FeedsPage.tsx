import Link from "next/link";
import { Suspense } from "react";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { StarIcon } from "./FeedsNav";
import { closeFriends } from "./FeedsNavLoader";

async function Favorites() {
  const close = await closeFriends();
  if (close?.count) return <Feed source={{ kind: "feeds", filter: "favorites" }} />;
  return (
    <div className="flex flex-col items-center rounded-lg bg-card px-6 py-10 text-center shadow-card">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-blue-soft text-link [&_svg]:h-8 [&_svg]:w-8">
        <StarIcon />
      </span>
      <h2 className="mt-4 text-[20px] font-bold">No favorites yet</h2>
      <p className="mt-1 max-w-[400px] text-[15px] text-muted">Add friends to your Close Friends list and their posts will show up here, newest first.</p>
      <Link
        href={close ? `/friends/lists/${close.id}` : "/friends/lists"}
        className="mt-4 flex h-9 items-center rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover"
      >
        Manage favorites
      </Link>
    </div>
  );
}

export function FeedsPage({ filter }: { filter: "all" | "favorites" | "friends" | "groups" | "pages" }) {
  return (
    <div className="mx-auto max-w-[680px] px-2 py-4 sm:px-4">
      <Suspense fallback={<FeedSkeleton />}>{filter === "favorites" ? <Favorites /> : <Feed source={{ kind: "feeds", filter }} />}</Suspense>
    </div>
  );
}
