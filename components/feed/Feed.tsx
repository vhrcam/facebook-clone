import { Suspense } from "react";
import { FeedSuggestions } from "@/components/friends/FeedSuggestions";
import { feedPage, type FeedSource } from "@/lib/feed";
import { currentUser } from "@/lib/session";
import { FeedList } from "./FeedList";
import { MeProvider } from "./me";

export type { FeedSource };

export async function Feed({ source }: { source: FeedSource }) {
  const me = await currentUser();
  const { posts, next } = await feedPage(source, me.id, null);
  return (
    <MeProvider me={{ id: me.id, name: me.name, firstName: me.firstName, username: me.username, avatar: me.avatar, defaultAudience: me.defaultAudience }}>
      <FeedList
        source={source}
        initial={posts}
        next={next}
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
