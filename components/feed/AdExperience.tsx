"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon, GiftIcon } from "@/components/icons";
import type { Ad, AdForm, AdShop, Order, Product, Shipping } from "@/lib/ads";
import { fbFull } from "@/lib/time";
import { adContact, placeAdOrder, submitAdForm } from "./actions";
import { AdLogo } from "./AdCard";
import { Dialog } from "./Dialog";

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const primary = "h-9 w-full rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-btn disabled:text-disabled";
const secondary = "h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press";
const field = "h-11 w-full rounded-md border border-divider bg-card px-3 text-[15px] outline-none focus:border-blue";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useContact() {
  const [contact, setContact] = useState<{ name: string; email: string } | null>(null);
  useEffect(() => {
    let live = true;
    adContact().then(
      (c) => live && setContact(c),
      () => live && setContact({ name: "", email: "" }),
    );
    return () => {
      live = false;
    };
  }, []);
  return [contact, setContact] as const;
}

function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-semibold text-muted">{text}</span>
      {children}
    </label>
  );
}

function Done({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-8 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-green text-white">
        <CheckIcon width={28} height={28} />
      </span>
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <div className="mt-2 text-[15px] text-muted">{children}</div>
      <button type="button" onClick={onClose} className={`${primary} mt-6 max-w-[320px]`}>
        Done
      </button>
    </div>
  );
}

function FormDialog({ ad, form, submitted, onSubmitted, onClose }: { ad: Ad; form: AdForm; submitted: number | null; onSubmitted: (at: number) => void; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [contact, setContact] = useContact();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [today] = useState(() => new Date().toLocaleDateString("en-CA"));
  const answered = form.questions.every((q) => (q.input === "date" ? (answers[q.key] ?? "") >= today : !!answers[q.key]));
  const valid = !!contact?.name.trim() && EMAIL.test(contact?.email.trim() ?? "") && answered;

  const submit = async () => {
    if (!contact || !valid) return;
    setBusy(true);
    setError("");
    const res = await submitAdForm(ad.id, contact, answers).catch(() => null);
    setBusy(false);
    if (!res) return setError("Something went wrong. Check your answers and try again.");
    setSentTo(res.email);
    onSubmitted(res.at);
    setStep(3);
  };

  if (submitted && step !== 3)
    return (
      <Dialog title={ad.advertiser} onClose={onClose} width={500}>
        <Done title="You already submitted this form" onClose={onClose}>
          You sent your info to {ad.advertiser} on <span suppressHydrationWarning>{fbFull(submitted)}</span>.
        </Done>
      </Dialog>
    );

  return (
    <Dialog title={ad.advertiser} onClose={onClose} onBack={step > 0 && step < 3 ? () => setStep(step - 1) : undefined} width={500}>
      {step < 3 && (
        <div className="h-1 shrink-0 bg-wash">
          <div className="h-full bg-blue transition-[width]" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      )}
      <div className="thin-scrollbar overflow-y-auto">
        {step === 0 && (
          <div className="pb-4">
            {ad.image && (
              <div className="relative aspect-[1.91/1] w-full bg-wash">
                <Image src={ad.image} alt="" fill sizes="500px" className="object-cover" />
              </div>
            )}
            <div className="flex flex-col items-center px-6 text-center">
              <div className="-mt-7 rounded-full ring-4 ring-card">
                <AdLogo ad={ad} size={56} />
              </div>
              <div className="mt-2 text-[15px] font-semibold">{ad.advertiser}</div>
              <h3 className="mt-3 text-2xl leading-7 font-bold">{form.title}</h3>
              <p className="mt-2 text-[15px] text-muted">{form.intro}</p>
            </div>
            <div className="px-4 pt-6">
              <button type="button" onClick={() => setStep(1)} className={primary}>
                Next
              </button>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4 p-4">
            {form.questions.map((q) => (
              <div key={q.key}>
                {q.input === "date" ? (
                  <Label text={q.label}>
                    <input type="date" min={today} value={answers[q.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })} className={field} />
                  </Label>
                ) : q.choices?.every((c) => /^\d+$/.test(c)) ? (
                  <Label text={q.label}>
                    <select value={answers[q.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })} className={field}>
                      <option value="" disabled>
                        Select
                      </option>
                      {q.choices.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Label>
                ) : (
                  <fieldset>
                    <legend className="mb-2 text-[17px] font-semibold">{q.label}</legend>
                    <div className="space-y-2">
                      {q.choices?.map((c) => (
                        <label key={c} className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-[15px] ${answers[q.key] === c ? "border-blue bg-blue-soft" : "border-divider hover:bg-hover"}`}>
                          <input type="radio" name={q.key} checked={answers[q.key] === c} onChange={() => setAnswers({ ...answers, [q.key]: c })} className="h-4 w-4 accent-blue" />
                          {c}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            ))}
            <div className="border-t border-line pt-4">
              <h3 className="text-[17px] font-semibold">Contact information</h3>
              <p className="mb-3 text-[13px] text-muted">We filled these in from your profile. You can change them.</p>
              <div className="space-y-3">
                <Label text="Full name">
                  <input value={contact?.name ?? ""} disabled={!contact} onChange={(e) => setContact({ name: e.target.value, email: contact?.email ?? "" })} autoComplete="name" className={field} />
                </Label>
                <Label text="Email">
                  <input type="email" value={contact?.email ?? ""} disabled={!contact} onChange={(e) => setContact({ name: contact?.name ?? "", email: e.target.value })} autoComplete="email" className={field} />
                </Label>
              </div>
            </div>
            <button type="button" disabled={!valid} onClick={() => setStep(2)} className={primary}>
              Next
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4 p-4">
            <h3 className="text-[17px] font-semibold">Privacy policy</h3>
            <p className="text-[15px] text-muted">
              By clicking Submit, you agree to send your info to {ad.advertiser}, who agrees to use it according to their privacy policy. Facebook will also use it subject to our Data Policy, including to auto-fill forms for
              ads.
            </p>
            <div className="rounded-lg bg-wash p-3 text-[15px]">
              <div className="font-semibold">{contact?.name}</div>
              <div className="text-muted">{contact?.email}</div>
              {form.questions.map((q) => (
                <div key={q.key} className="mt-2">
                  <span className="text-muted">{q.label}: </span>
                  {answers[q.key]}
                </div>
              ))}
            </div>
            {error && <p className="text-[13px] text-red">{error}</p>}
            <button type="button" disabled={busy} onClick={submit} className={primary}>
              {busy ? "Submitting..." : "Submit"}
            </button>
          </div>
        )}
        {step === 3 && (
          <Done title="Thanks, you're all set." onClose={onClose}>
            {form.thanks.replace("{email}", sentTo)}
          </Done>
        )}
      </div>
    </Dialog>
  );
}

type View = { at: "store" } | { at: "product"; product: Product } | { at: "cart" } | { at: "checkout" } | { at: "placed"; order: Order };

function CartIcon(props: { width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
      <circle cx={10} cy={20.5} r={1} fill="currentColor" />
      <circle cx={18} cy={20.5} r={1} fill="currentColor" />
    </svg>
  );
}

function ShopDialog({ ad, shop, onClose }: { ad: Ad; shop: AdShop; onClose: () => void }) {
  const [view, setView] = useState<View>({ at: "store" });
  const [cart, setCart] = useState<{ id: string; qty: number }[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [contact] = useContact();
  const [ship, setShip] = useState<Shipping | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const form = ship ?? { name: contact?.name ?? "", email: contact?.email ?? "", street: "", city: "", state: "", zip: "" };
  const lines = cart.flatMap((l) => {
    const p = shop.products.find((x) => x.id === l.id);
    return p ? [{ ...p, qty: l.qty }] : [];
  });
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const ready = !!form.name.trim() && EMAIL.test(form.email.trim()) && !!form.street.trim() && !!form.city.trim() && !!form.state.trim() && /^\d{5}(-\d{4})?$/.test(form.zip.trim());

  const open = (product: Product) => {
    setQty(1);
    setAdded(false);
    setView({ at: "product", product });
  };
  const add = (id: string, n: number) => {
    setCart((c) => (c.some((l) => l.id === id) ? c.map((l) => (l.id === id ? { ...l, qty: Math.min(10, l.qty + n) } : l)) : [...c, { id, qty: n }]));
    setAdded(true);
  };
  const setLine = (id: string, n: number) => setCart((c) => (n < 1 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty: Math.min(10, n) } : l))));
  const place = async () => {
    if (!ready || !lines.length) return;
    setBusy(true);
    setError("");
    const order = await placeAdOrder(ad.id, cart, form).catch(() => null);
    setBusy(false);
    if (!order) return setError("We couldn't place your order. Check your shipping info and try again.");
    setCart([]);
    setView({ at: "placed", order });
  };
  const back = view.at === "product" || view.at === "cart" ? () => setView({ at: "store" }) : view.at === "checkout" ? () => setView({ at: "cart" }) : undefined;
  const edit = (key: keyof Shipping) => (e: { target: { value: string } }) => setShip({ ...form, [key]: e.target.value });

  return (
    <Dialog title={ad.advertiser} onClose={onClose} onBack={back} width={760} full>
      {view.at !== "placed" && (
        <div className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-2">
          <AdLogo ad={ad} size={28} />
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">Shop</span>
          <button type="button" onClick={() => setView({ at: "cart" })} aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className={`${secondary} relative flex items-center gap-1.5`}>
            <CartIcon />
            Cart
            {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[12px] text-white">{count}</span>}
          </button>
        </div>
      )}
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
        {view.at === "store" && (
          <div className="pb-4">
            {ad.image && (
              <div className="relative aspect-[1.91/1] w-full bg-wash">
                <Image src={ad.image} alt="" fill sizes="760px" className="object-cover" />
              </div>
            )}
            <div className="px-4 pt-3">
              <h3 className="text-xl font-bold">{ad.headline}</h3>
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-blue-soft px-3 py-2 text-[15px] font-semibold text-blue">
                <GiftIcon width={18} height={18} />
                {shop.offer}
              </div>
              <h4 className="mt-4 mb-2 text-[17px] font-semibold">Products</h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {shop.products.map((p) => (
                  <button key={p.id} type="button" onClick={() => open(p)} className="group min-w-0 rounded-lg text-left">
                    <span className="relative block aspect-square overflow-hidden rounded-lg bg-wash">
                      {p.photo && <Image src={p.photo} alt="" fill sizes="240px" className="object-cover group-hover:opacity-90" />}
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-[15px] leading-5">{p.name}</span>
                    <span className="block text-[15px] font-semibold">{money(p.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {view.at === "product" && (
          <div className="grid gap-4 p-4 md:grid-cols-2">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-wash">
              {view.product.photo && <Image src={view.product.photo} alt="" fill sizes="360px" className="object-cover" />}
            </div>
            <div className="flex flex-col">
              <h3 className="text-2xl leading-7 font-bold">{view.product.name}</h3>
              <div className="mt-1 text-[17px] font-semibold">{money(view.product.price)}</div>
              <p className="mt-3 text-[15px] text-muted">{view.product.about}</p>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[15px] font-semibold">Quantity</span>
                <select aria-label="Quantity" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="h-9 rounded-md border border-divider bg-card px-2 text-[15px]">
                  {Array.from({ length: 10 }, (_, i) => (
                    <option key={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
              <button type="button" onClick={() => add(view.product.id, qty)} className={`${primary} mt-4`}>
                Add to cart
              </button>
              {added && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-wash px-3 py-2 text-[15px]">
                  <span className="flex items-center gap-1.5">
                    <CheckIcon width={16} height={16} className="text-green" />
                    Added to cart
                  </span>
                  <button type="button" onClick={() => setView({ at: "cart" })} className="font-semibold text-link hover:underline">
                    View cart
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {view.at === "cart" && (
          <div className="p-4">
            <h3 className="text-xl font-bold">Your cart</h3>
            {!lines.length ? (
              <div className="py-10 text-center">
                <p className="text-[15px] text-muted">Your cart is empty.</p>
                <button type="button" onClick={() => setView({ at: "store" })} className={`${secondary} mt-3`}>
                  Keep shopping
                </button>
              </div>
            ) : (
              <>
                <ul className="mt-3 divide-y divide-line">
                  {lines.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 py-3">
                      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-wash">{l.photo && <Image src={l.photo} alt="" fill sizes="64px" className="object-cover" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{l.name}</span>
                        <span className="block text-[13px] text-muted">{money(l.price)} each</span>
                      </span>
                      <span className="flex items-center rounded-full bg-btn">
                        <button type="button" aria-label={`Remove one ${l.name}`} onClick={() => setLine(l.id, l.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full text-lg hover:bg-press">
                          −
                        </button>
                        <span className="w-6 text-center text-[15px] font-semibold tabular-nums">{l.qty}</span>
                        <button type="button" aria-label={`Add one ${l.name}`} disabled={l.qty >= 10} onClick={() => setLine(l.id, l.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full text-lg hover:bg-press disabled:text-disabled">
                          +
                        </button>
                      </span>
                      <span className="w-20 text-right text-[15px] font-semibold tabular-nums">{money(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 space-y-1 border-t border-line pt-3 text-[15px]">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span>{money(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between text-[17px] font-bold">
                    <span>Total</span>
                    <span>{money(total)}</span>
                  </div>
                </div>
                <button type="button" onClick={() => setView({ at: "checkout" })} className={`${primary} mt-4`}>
                  Check out
                </button>
              </>
            )}
          </div>
        )}
        {view.at === "checkout" && (
          <div className="space-y-3 p-4">
            <h3 className="text-xl font-bold">Shipping</h3>
            <Label text="Full name">
              <input value={form.name} onChange={edit("name")} autoComplete="name" className={field} />
            </Label>
            <Label text="Email">
              <input type="email" value={form.email} onChange={edit("email")} autoComplete="email" className={field} />
            </Label>
            <Label text="Street address">
              <input value={form.street} onChange={edit("street")} autoComplete="street-address" className={field} />
            </Label>
            <div className="grid grid-cols-[1fr_88px_112px] gap-2">
              <Label text="City">
                <input value={form.city} onChange={edit("city")} autoComplete="address-level2" className={field} />
              </Label>
              <Label text="State">
                <input value={form.state} onChange={edit("state")} autoComplete="address-level1" className={field} />
              </Label>
              <Label text="ZIP code">
                <input value={form.zip} inputMode="numeric" onChange={edit("zip")} autoComplete="postal-code" className={field} />
              </Label>
            </div>
            <div className="rounded-lg bg-wash p-3 text-[15px]">
              {lines.map((l) => (
                <div key={l.id} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {l.qty} × {l.name}
                  </span>
                  <span className="tabular-nums">{money(l.price * l.qty)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-divider pt-2 font-bold">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
            </div>
            <p className="text-[13px] text-muted">Demo shop: no payment is collected and nothing ships.</p>
            {error && <p className="text-[13px] text-red">{error}</p>}
            <button type="button" disabled={!ready || busy || !lines.length} onClick={place} className={primary}>
              {busy ? "Placing order..." : "Place order"}
            </button>
          </div>
        )}
        {view.at === "placed" && (
          <Done title="Order placed" onClose={onClose}>
            <p>
              Your order from {ad.advertiser} is confirmed. Order #{view.order.number}
            </p>
            <div className="mx-auto mt-4 max-w-[360px] rounded-lg bg-wash p-3 text-left text-[15px] text-text">
              {view.order.items.map((l) => (
                <div key={l.id} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {l.qty} × {l.name}
                  </span>
                  <span className="tabular-nums">{money(l.price * l.qty)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-divider pt-2 font-bold">
                <span>Total</span>
                <span>{money(view.order.total)}</span>
              </div>
              <div className="mt-3 text-[13px] text-muted">
                Ships to {view.order.ship.name}, {view.order.ship.street}, {view.order.ship.city}, {view.order.ship.state} {view.order.ship.zip}
              </div>
            </div>
          </Done>
        )}
      </div>
    </Dialog>
  );
}

export function AdExperience({ ad, submitted, onSubmitted, onClose }: { ad: Ad; submitted: number | null; onSubmitted: (at: number) => void; onClose: () => void }) {
  const e = ad.experience;
  if (e?.type === "shop") return <ShopDialog ad={ad} shop={e} onClose={onClose} />;
  if (e?.type === "form") return <FormDialog ad={ad} form={e} submitted={submitted} onSubmitted={onSubmitted} onClose={onClose} />;
  return null;
}

export function AdOpener({ ad, className, children }: { ad: Ad; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(ad.submitted);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <AdExperience ad={ad} submitted={submitted} onSubmitted={setSubmitted} onClose={() => setOpen(false)} />}
    </>
  );
}
