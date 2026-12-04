import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { CATEGORIES, CONDITIONS } from "@/components/marketplace/categories";
import { run } from "./db";
import { mediaUrl } from "./media";
import { shortPlace } from "./places";
import { CARD_COLUMNS, toCard, type UserCard } from "./users";

export type ListingCard = { id: string; title: string; price: number; location: string | null; photo: string | null; status: string; sellerId: string; createdAt: number };
export type Listing = ListingCard & {
  description: string | null;
  category: string;
  condition: string;
  photos: { id: string; url: string; width: number; height: number }[];
  seller: UserCard & { city: string | null; joinedAt: number };
  saved: boolean;
  saves: number;
};

const CARD = `l.id, l.title, l.price, l.location, l.status, l.seller_id, l.created_at,
  (select media_id from listing_photos p where p.listing_id = l.id order by position limit 1) as photo_id`;

const toListingCard = (r: Row): ListingCard => ({
  id: r.id as string,
  title: r.title as string,
  price: Number(r.price),
  location: (r.location as string | null) ?? null,
  photo: mediaUrl(r.photo_id as string | null),
  status: r.status as string,
  sellerId: r.seller_id as string,
  createdAt: Number(r.created_at),
});

export async function browseListings(opts: { category?: string; q?: string; viewerId?: string; limit?: number } = {}) {
  const where = ["l.status = 'active'"];
  const args: (string | number)[] = [];
  if (opts.category === "free") where.push("l.price = 0");
  else if (opts.category) {
    where.push("l.category = ?");
    args.push(opts.category);
  }
  if (opts.q) {
    where.push("(lower(l.title) like ? or lower(coalesce(l.description, '')) like ?)");
    args.push(`%${opts.q.toLowerCase()}%`, `%${opts.q.toLowerCase()}%`);
  }
  if (opts.viewerId) {
    where.push("l.seller_id != ?");
    args.push(opts.viewerId);
  }
  const { rows } = await run(`select ${CARD} from listings l where ${where.join(" and ")} order by l.created_at desc limit ?`, [...args, opts.limit ?? 60]);
  return rows.map(toListingCard);
}

export async function sellerListings(sellerId: string) {
  const { rows } = await run(
    `select ${CARD}, (select count(*) from saved_listings s where s.listing_id = l.id) as saves
     from listings l where l.seller_id = ? order by l.status = 'active' desc, l.created_at desc`,
    [sellerId],
  );
  return rows.map((r) => ({ ...toListingCard(r), saves: Number(r.saves) }));
}

export async function savedListings(userId: string) {
  const { rows } = await run(
    `select ${CARD} from saved_listings s join listings l on l.id = s.listing_id where s.user_id = ? order by s.saved_at desc`,
    [userId],
  );
  return rows.map(toListingCard);
}

export async function moreFromSeller(sellerId: string, exceptId: string, limit = 6) {
  const { rows } = await run(
    `select ${CARD} from listings l where l.seller_id = ? and l.id != ? and l.status = 'active' order by l.created_at desc limit ?`,
    [sellerId, exceptId, limit],
  );
  return rows.map(toListingCard);
}

export async function getListingCard(id: string) {
  const { rows } = await run(`select ${CARD} from listings l where l.id = ?`, [id]);
  return rows[0] ? toListingCard(rows[0]) : null;
}

export async function getListing(id: string, viewerId: string): Promise<Listing | null> {
  const { rows } = await run(
    `select ${CARD}, l.description, l.category, l.condition,
       exists(select 1 from saved_listings s where s.listing_id = l.id and s.user_id = ?2) as saved,
       (select count(*) from saved_listings s where s.listing_id = l.id) as saves,
       ${CARD_COLUMNS.split(", ").map((c) => `u.${c} as u_${c}`).join(", ")}, u.city as u_city, u.created_at as u_created
     from listings l join users u on u.id = l.seller_id where l.id = ?1`,
    [id, viewerId],
  );
  const r = rows[0];
  if (!r) return null;
  const photos = await run(
    "select m.id, m.width, m.height from listing_photos p join media m on m.id = p.media_id where p.listing_id = ? order by p.position",
    [id],
  );
  const seller = toCard(Object.fromEntries(CARD_COLUMNS.split(", ").map((c) => [c, r[`u_${c}`]])) as unknown as Row);
  return {
    ...toListingCard(r),
    description: (r.description as string | null) ?? null,
    category: r.category as string,
    condition: r.condition as string,
    photos: photos.rows.map((p) => ({ id: p.id as string, url: mediaUrl(p.id as string)!, width: Number(p.width), height: Number(p.height) })),
    seller: { ...seller, city: (r.u_city as string | null) ?? null, joinedAt: Number(r.u_created) },
    saved: Boolean(r.saved),
    saves: Number(r.saves),
  };
}

export type NewListing = { title: string; price: number; category: string; condition: string; description: string | null; location: string | null };

export function checkListing(l: NewListing) {
  if (!l.title) return "Add a title.";
  if (!Number.isInteger(l.price) || l.price < 0 || l.price > 10_000_000) return "Enter a price between $0 and $10,000,000.";
  if (!CATEGORIES.some((c) => c.slug === l.category)) return "Choose a category.";
  if (!CONDITIONS.some((c) => c.value === l.condition)) return "Choose a condition.";
  return null;
}

export async function createListing(sellerId: string, l: NewListing, mediaIds: string[]) {
  const id = randomUUID();
  await run(
    "insert into listings (id, seller_id, title, price, category, condition, description, location, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, sellerId, l.title, l.price, l.category, l.condition, l.description, l.location, Date.now()],
  );
  for (const [position, mediaId] of mediaIds.entries()) {
    await run("insert into listing_photos (listing_id, media_id, position) values (?, ?, ?)", [id, mediaId, position]);
  }
  return id;
}

export async function setListingStatus(id: string, sellerId: string, status: "active" | "sold") {
  const { rowsAffected } = await run("update listings set status = ?, updated_at = ? where id = ? and seller_id = ?", [status, Date.now(), id, sellerId]);
  return rowsAffected > 0;
}

export async function setListingPrice(id: string, sellerId: string, price: number) {
  const { rowsAffected } = await run("update listings set price = ?, updated_at = ? where id = ? and seller_id = ?", [price, Date.now(), id, sellerId]);
  return rowsAffected > 0;
}

export async function removeListing(id: string, sellerId: string) {
  const { rowsAffected } = await run("delete from listings where id = ? and seller_id = ?", [id, sellerId]);
  return rowsAffected > 0;
}

export async function saveListing(userId: string, listingId: string, saved: boolean) {
  if (saved) await run("insert or ignore into saved_listings (user_id, listing_id, saved_at) values (?, ?, ?)", [userId, listingId, Date.now()]);
  else await run("delete from saved_listings where user_id = ? and listing_id = ?", [userId, listingId]);
}

export async function listingTitle(id: string) {
  const { rows } = await run("select title from listings where id = ?", [id]);
  return (rows[0]?.title as string | undefined) ?? null;
}

export async function cityOf(userId: string) {
  const { rows } = await run("select city from users where id = ?", [userId]);
  const city = rows[0]?.city as string | null | undefined;
  return city ? shortPlace(city) : null;
}
