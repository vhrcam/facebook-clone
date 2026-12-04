import { Suspense } from "react";
import { FeedSuggestions } from "@/components/friends/FeedSuggestions";
import { adsFor } from "@/lib/ads";
import { feedPage, type FeedSource } from "@/lib/feed";
import { currentUser } from "@/lib/session";
import { FeedList } from "./FeedList";
import { MeProvider } from "./me";

export type { FeedSource };

export async function Feed({ source }: { source: FeedSource }) {
  const me = await currentUser();
  const [{ posts, next }, ads] = await Promise.all([feedPage(source, me.id, null), source.kind === "home" ? adsFor(me.id) : []]);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <FeedList
        key={source.kind === "profile" ? `${JSON.stringify(source)}:${posts.map((p) => p.id).join()}` : undefined}
        source={source}
        initial={posts}
        next={next}
        ads={ads}
        extra={
          source.kind === "home" && (
            <Suspense>
              <FeedSuggestions />
            </Suspense>
          )
        }
      />
    </MeProvider>
  );
}
