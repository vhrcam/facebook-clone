"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createListing } from "@/app/(app)/marketplace/actions";
import { Avatar } from "@/components/Avatar";
import { ChevronRight, CloseIcon, GlobeIcon } from "@/components/icons";
import { CATEGORIES, CONDITIONS, conditionLabel, formatPrice } from "./categories";
import { MarketIcon } from "./icons";

type Me = { name: string; username: string; avatar: string | null };
type Picked = { file: File; url: string };

const field = "h-14 w-full rounded-md border border-divider bg-card px-3 text-[17px] outline-none focus:border-blue";

export function CreateListing({ me, city }: { me: Me; city: string | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Picked[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(city ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const urls = useRef<string[]>([]);
  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const amount = Number(price.replace(/[$,\s]/g, ""));
  const ready = photos.length > 0 && title.trim() && price.trim() !== "" && Number.isFinite(amount) && category && condition;

  const publish = () => {
    const form = new FormData();
    form.set("title", title);
    form.set("price", price);
    form.set("category", category);
    form.set("condition", condition);
    form.set("description", description);
    form.set("location", location);
    photos.forEach((p) => form.append("photos", p.file));
    start(async () => {
      const result = await createListing(form);
      if ("error" in result) setError(result.error ?? null);
      else router.push(`/marketplace/item/${result.id}`);
    });
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col lg:flex-row">
      <div className="flex w-full shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:w-[360px]">
        <div className="thin-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
          <p className="flex items-center gap-1 text-[13px] text-muted">
            <Link href="/marketplace" className="hover:underline">
              Marketplace
            </Link>
            <ChevronRight width={12} height={12} />
            Create listing
          </p>
          <h1 className="text-[24px] font-bold leading-tight">Item for sale</h1>
          <div className="flex items-center gap-3">
            <Avatar user={me} size={40} />
            <div>
              <p className="text-[15px] font-semibold">{me.name}</p>
              <p className="flex items-center gap-1 text-[13px] text-muted">
                Listing to Marketplace · <GlobeIcon width={12} height={12} /> Public
              </p>
            </div>
          </div>
          <p className="pt-1 text-[15px]">
            <span className="font-semibold">Photos · {photos.length} / 10</span>
            <span className="text-muted"> - You can add up to 10 photos.</span>
          </p>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = [...(e.target.files ?? [])].slice(0, 10 - photos.length);
              e.target.value = "";
              const added = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
              urls.current.push(...added.map((p) => p.url));
              setPhotos((list) => [...list, ...added]);
            }}
          />
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((p, i) => (
                <div key={p.url} className="relative aspect-square overflow-hidden rounded-lg bg-btn">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => setPhotos((list) => list.filter((_, j) => j !== i))}
                    className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-card shadow-card"
                  >
                    <CloseIcon width={12} height={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {photos.length < 10 && (
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex h-[140px] w-full flex-col items-center justify-center rounded-lg border border-divider bg-wash hover:bg-hover"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-btn">
                <MarketIcon name="photo" />
              </span>
              <span className="mt-2 text-[15px] font-semibold">Add photos</span>
              <span className="text-[13px] text-muted">or drag and drop</span>
            </button>
          )}
          <div className="pt-2">
            <p className="text-[17px] font-semibold">Required</p>
            <p className="text-[13px] text-muted">Be as descriptive as possible.</p>
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="Title" aria-label="Title" className={field} />
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder="Price" aria-label="Price" className={field} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={`${field} ${category ? "" : "text-muted"}`}>
            <option value="" disabled>
              Category
            </option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} aria-label="Condition" className={`${field} ${condition ? "" : "text-muted"}`}>
            <option value="" disabled>
              Condition
            </option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <div className="pt-2">
            <p className="text-[17px] font-semibold">More details</p>
            <p className="text-[13px] text-muted">Attract more interest by including more details.</p>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Description"
            aria-label="Description"
            className="w-full resize-none rounded-md border border-divider bg-card p-3 text-[17px] outline-none focus:border-blue"
          />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" aria-label="Location" className={field} />
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
          <button
            disabled={!ready || pending}
            onClick={publish}
            className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
          >
            {pending ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>
      <div className="flex flex-1 justify-center p-4 lg:p-8">
        <div className="w-full max-w-[1000px] rounded-lg bg-card p-4 shadow-card">
          <p className="text-[17px] font-semibold">Preview</p>
          <div className="mt-3 flex min-h-[480px] flex-col overflow-hidden rounded-lg border border-divider md:flex-row">
            <div className="grid min-h-[300px] flex-1 place-items-center bg-wash">
              {photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photos[0].url} alt="" className="max-h-[480px] w-full object-contain" />
              ) : (
                <div className="px-8 text-center">
                  <p className="text-[20px] font-bold text-muted">Your listing preview</p>
                  <p className="mt-1 text-[15px] text-muted">As you create your listing, you can preview how it will appear to others on Marketplace.</p>
                </div>
              )}
            </div>
            <div className="w-full p-4 md:w-[320px]">
              <p className={`text-[24px] font-bold leading-tight ${title.trim() ? "" : "text-muted/60"}`}>{title.trim() || "Title"}</p>
              <p className={`mt-1 text-[17px] ${price.trim() ? "" : "text-muted/60"}`}>{price.trim() && Number.isFinite(amount) ? formatPrice(amount) : "Price"}</p>
              <p className="mt-1 text-[13px] text-muted">Listed a few seconds ago{location ? ` in ${location}` : ""}</p>
              <p className="mt-4 text-[17px] font-semibold">Details</p>
              {condition && <p className="mt-1 text-[15px]">Condition: {conditionLabel(condition)}</p>}
              <p className={`mt-1 whitespace-pre-line text-[15px] ${description.trim() ? "" : "text-muted/60"}`}>{description.trim() || "Description will appear here."}</p>
              <div className="my-4 border-t border-divider" />
              <p className="text-[17px] font-semibold">Seller information</p>
              <div className="mt-2 flex items-center gap-3">
                <Avatar user={me} size={36} />
                <span className="text-[15px] font-semibold">{me.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
