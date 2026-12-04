import "server-only";
import { run } from "./db";
import { COLUMNS, getPost, hydrate, VISIBLE } from "./posts";

export async function reelFeed(viewerId: string, startId?: string, limit = 40) {
  const { rows } = await run(
    `select ${COLUMNS} from posts p where p.kind = 'reel' and ${VISIBLE}
       and exists (select 1 from post_media pm join media m on m.id = pm.media_id where pm.post_id = p.id and m.duration is not null)
     order by p.created_at desc limit ?2`,
    [viewerId, limit],
  );
  const reels = await hydrate(rows, viewerId);
  if (startId && !reels.some((r) => r.id === startId)) {
    const start = await getPost(startId, viewerId);
    if (start?.kind === "reel") reels.unshift(start);
  }
  return reels;
}
