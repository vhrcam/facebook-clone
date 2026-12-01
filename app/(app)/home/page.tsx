import { Suspense } from "react";
import { Composer } from "@/components/feed/Composer";
import { ComposerSkeleton } from "@/components/feed/ComposerCard";
import { Feed } from "@/components/feed/Feed";
import { FeedSkeleton } from "@/components/feed/FeedList";
import { WelcomeCard } from "@/components/friends/WelcomeCard";
import { LeftSidebar, LeftSidebarFallback } from "@/components/shell/LeftSidebar";
import { RightRail } from "@/components/shell/RightRail";
import { StoriesTray, StoriesTraySkeleton } from "@/components/stories/StoriesTray";

export default function Home() {
  return (
    <div className="flex">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[300px] shrink-0 min-[1100px]:block 2xl:w-[360px]">
        <Suspense fallback={<LeftSidebarFallback />}>
          <LeftSidebar />
        </Suspense>
      </aside>
      <main className="flex min-w-0 flex-1 justify-center px-2 py-4 sm:px-8">
        <div className="w-full max-w-[680px]">
          <Suspense fallback={<ComposerSkeleton />}>
            <Composer />
          </Suspense>
          <Suspense fallback={<StoriesTraySkeleton />}>
            <StoriesTray />
          </Suspense>
          <Suspense>
            <WelcomeCard />
          </Suspense>
          <Suspense fallback={<FeedSkeleton />}>
            <Feed source={{ kind: "home" }} />
          </Suspense>
        </div>
      </main>
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[300px] shrink-0 min-[900px]:block 2xl:w-[360px]">
        <Suspense>
          <RightRail />
        </Suspense>
      </aside>
    </div>
  );
}
