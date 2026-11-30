import { Suspense } from "react";
import { LeftSidebar, LeftSidebarFallback } from "@/components/shell/LeftSidebar";
import { RightRail } from "@/components/shell/RightRail";

export default function Home() {
  return (
    <div className="flex">
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[300px] shrink-0 min-[1100px]:block 2xl:w-[360px]">
        <Suspense fallback={<LeftSidebarFallback />}>
          <LeftSidebar />
        </Suspense>
      </aside>
      <main className="flex min-w-0 flex-1 justify-center px-2 py-4 sm:px-8">
        <div className="w-full max-w-[680px]" />
      </main>
      <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-[300px] shrink-0 min-[900px]:block 2xl:w-[360px]">
        <Suspense>
          <RightRail />
        </Suspense>
      </aside>
    </div>
  );
}
