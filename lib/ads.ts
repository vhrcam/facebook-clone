import "server-only";
import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { report } from "./content-reports";
import { run } from "./db";
import { mediaUrl } from "./media";

export type Product = { id: string; name: string; price: number; photo: string | null; about: string };
export type Question = { key: string; label: string; choices?: string[]; input?: "date" };
export type AdForm = { type: "form"; title: string; intro: string; questions: Question[]; thanks: string };
export type AdShop = { type: "shop"; offer: string; products: Product[] };
export type Experience = AdForm | AdShop;
export type Shipping = { name: string; email: string; street: string; city: string; state: string; zip: string };
export type Order = { number: string; items: { id: string; name: string; price: number; qty: number }[]; total: number; ship: Shipping };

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
  experience: Experience | null;
  submitted: number | null;
};

function experienceOf(raw: unknown): Experience | null {
  try {
    const e = JSON.parse(String(raw ?? "null"));
    if (e?.type === "shop") return { ...e, products: e.products.map((p: Product) => ({ ...p, photo: mediaUrl(p.photo) })) };
    return e?.type === "form" ? e : null;
  } catch {
    return null;
  }
}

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
  experience: experienceOf(r.experience),
  submitted: r.submitted == null ? null : Number(r.submitted),
});

export async function adsFor(viewerId: string, limit = 6) {
  const { rows } = await run(
    `select a.*, (select max(x.created_at) from ad_responses x where x.ad_id = a.id and x.user_id = ? and x.kind = 'lead') as submitted
     from ads a where not exists (select 1 from hidden_ads h where h.ad_id = a.id and h.user_id = ?)
     order by random() limit ?`,
    [viewerId, viewerId, limit],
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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function adExperience(adId: string) {
  const { rows } = await run("select experience from ads where id = ?", [adId]);
  return rows.length ? experienceOf(rows[0].experience) : null;
}

export async function contactOf(userId: string) {
  const { rows } = await run("select first_name, last_name, email from users where id = ?", [userId]);
  const r = rows[0];
  return { name: r ? `${r.first_name} ${r.last_name}` : "", email: (r?.email as string | undefined) ?? "" };
}

export async function submitLead(userId: string, adId: string, contact: { name: string; email: string }, answers: Record<string, string>) {
  const form = await adExperience(adId);
  const name = clean(contact?.name, 100);
  const email = clean(contact?.email, 200);
  if (form?.type !== "form" || !name || !EMAIL.test(email)) return null;
  const today = new Date().toISOString().slice(0, 10);
  const picked: Record<string, string> = {};
  for (const q of form.questions) {
    const v = clean(answers?.[q.key], 100);
    if (q.choices ? !q.choices.includes(v) : q.input === "date" ? !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < today : !v) return null;
    picked[q.key] = v;
  }
  const at = Date.now();
  await run("insert into ad_responses (id, ad_id, user_id, kind, data, created_at) values (?, ?, ?, 'lead', ?, ?)", [
    randomUUID(),
    adId,
    userId,
    JSON.stringify({ name, email, answers: picked }),
    at,
  ]);
  return { at, email };
}

export async function placeOrder(userId: string, adId: string, cart: { id: string; qty: number }[], shipping: Shipping): Promise<Order | null> {
  const shop = await adExperience(adId);
  if (shop?.type !== "shop" || !Array.isArray(cart)) return null;
  const items: Order["items"] = [];
  for (const line of cart.slice(0, 20)) {
    const p = shop.products.find((x) => x.id === line?.id);
    const qty = Math.floor(Number(line?.qty));
    if (!p || !(qty >= 1 && qty <= 10) || items.some((x) => x.id === p.id)) return null;
    items.push({ id: p.id, name: p.name, price: p.price, qty });
  }
  const ship = {
    name: clean(shipping?.name, 100),
    email: clean(shipping?.email, 200),
    street: clean(shipping?.street, 200),
    city: clean(shipping?.city, 100),
    state: clean(shipping?.state, 50),
    zip: clean(shipping?.zip, 10),
  };
  if (!items.length || !ship.name || !EMAIL.test(ship.email) || !ship.street || !ship.city || !ship.state || !/^\d{5}(-\d{4})?$/.test(ship.zip)) return null;
  const order = { number: String(Math.floor(10_000_000 + Math.random() * 90_000_000)), items, total: items.reduce((n, x) => n + x.price * x.qty, 0), ship };
  await run("insert into ad_responses (id, ad_id, user_id, kind, data, created_at) values (?, ?, ?, 'order', ?, ?)", [randomUUID(), adId, userId, JSON.stringify(order), Date.now()]);
  return order;
}
