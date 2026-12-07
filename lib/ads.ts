import "server-only";
import type { Row } from "@libsql/client";
import { report } from "./content-reports";
import { run } from "./db";
import { mediaUrl } from "./media";

export type Ad = {
  id: string;
  advertiser: string;
  color: string;
  text: string;
  headline: string;
  domain: string;
  cta: string;
  image: string | null;
  likes: number;
  comments: number;
  shares: number;
};

const toAd = (r: Row): Ad => ({
  id: r.id as string,
  advertiser: r.advertiser as string,
  color: r.color as string,
  text: r.text as string,
  headline: r.headline as string,
  domain: r.domain as string,
  cta: r.cta as string,
  image: mediaUrl(r.media_id as string | null),
  likes: Number(r.likes),
  comments: Number(r.comments),
  shares: Number(r.shares),
});

export async function adsFor(viewerId: string, limit = 6) {
  const { rows } = await run(
    `select a.* from ads a where not exists (select 1 from hidden_ads h where h.ad_id = a.id and h.user_id = ?)
     order by random() limit ?`,
    [viewerId, limit],
  );
  return rows.map(toAd);
}

export async function setAdHidden(viewerId: string, adId: string, hidden: boolean) {
  if (hidden) await run("insert or ignore into hidden_ads (user_id, ad_id, hidden_at) select ?, id, ? from ads where id = ?", [viewerId, Date.now(), adId]);
  else await run("delete from hidden_ads where user_id = ? and ad_id = ?", [viewerId, adId]);
}

export async function setAdvertiserHidden(viewerId: string, adId: string, hidden: boolean) {
  const same = "select a.id from ads a where a.advertiser = (select advertiser from ads where id = ?)";
  if (hidden) await run(`insert or ignore into hidden_ads (user_id, ad_id, hidden_at) select ?, id, ? from (${same})`, [viewerId, Date.now(), adId]);
  else await run(`delete from hidden_ads where user_id = ? and ad_id in (${same})`, [viewerId, adId]);
}

export async function reportAd(viewerId: string, adId: string, reason: string) {
  const { rows } = await run("select 1 from ads where id = ?", [adId]);
  if (!rows.length || !(await report(viewerId, "ad", adId, reason))) return false;
  await setAdHidden(viewerId, adId, true);
  return true;
}
