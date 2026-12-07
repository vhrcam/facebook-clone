"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPage } from "@/app/(app)/pages/actions";
import { ChevronRight } from "@/components/icons";
import { FlagIcon } from "./icons";

export const PAGE_CATEGORIES = [
  "Artist",
  "Bakery",
  "Bicycle shop",
  "Bookstore",
  "Brand",
  "Coffee shop",
  "Clothing store",
  "Community",
  "Education",
  "Florist",
  "Food truck",
  "Gym/Physical fitness center",
  "Hair salon",
  "Local business",
  "Musician/band",
  "News & media website",
  "Nonprofit organization",
  "Personal blog",
  "Pet service",
  "Photographer",
  "Podcast",
  "Public figure",
  "Restaurant",
  "Sports team",
  "Veterinarian",
  "Video creator",
  "Video game",
  "Yoga studio",
];

const field = "w-full rounded-md border border-divider bg-card px-3 text-[17px] outline-none focus:border-blue";

export function CreatePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const ready = name.trim() && category.trim();

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col lg:flex-row">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ready) return;
          const form = new FormData();
          form.set("name", name);
          form.set("category", category);
          form.set("bio", bio);
          start(async () => {
            const result = await createPage(form);
            if ("error" in result) setError(result.error ?? null);
            else router.push(`/p/${result.slug}`);
          });
        }}
        className="flex w-full shrink-0 flex-col bg-card shadow-[1px_0_2px_var(--shadow)] lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:w-[360px]"
      >
        <div className="thin-scrollbar flex-1 overflow-y-auto p-4">
          <p className="flex items-center gap-1 text-[13px] text-muted">
            <Link href="/pages" className="hover:underline">
              Pages
            </Link>
            <ChevronRight width={12} height={12} />
            Create a Page
          </p>
          <h1 className="mt-1 text-[24px] font-bold">Create a Page</h1>
          <p className="mt-1 text-[15px] text-muted">
            Your Page is where people go to learn more about you. Make sure yours has all the information they may need.
          </p>
          <label className="mt-4 block">
            <span className="sr-only">Page name (required)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={75} placeholder="Page name (required)" className={`${field} h-14`} />
          </label>
          <p className="mt-1 px-1 text-[13px] text-muted">Use the name of your business, brand or organization, or a name that explains what the Page is about.</p>
          <label className="mt-3 block">
            <span className="sr-only">Category (required)</span>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={60}
              list="page-categories"
              placeholder="Category (required)"
              className={`${field} h-14`}
            />
          </label>
          <datalist id="page-categories">
            {PAGE_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <p className="mt-1 px-1 text-[13px] text-muted">Enter a category that best describes you.</p>
          <label className="mt-3 block">
            <span className="sr-only">Bio (optional)</span>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={255} rows={4} placeholder="Bio (optional)" className={`${field} resize-none py-3`} />
          </label>
          <p className="mt-1 px-1 text-[13px] text-muted">Tell people a little about what you do. {bio.length}/255</p>
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
          <button
            disabled={!ready || pending}
            className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
          >
            {pending ? "Creating..." : "Create Page"}
          </button>
        </div>
      </form>
      <Preview name={name} category={category} bio={bio} />
    </div>
  );
}

function Preview({ name, category, bio }: { name: string; category: string; bio: string }) {
  return (
    <div className="flex flex-1 justify-center p-4 lg:p-8">
      <div className="w-full max-w-[1000px] rounded-lg bg-card p-4 shadow-card">
        <p className="text-[17px] font-semibold">Desktop preview</p>
        <div className="mt-3 overflow-hidden rounded-lg border border-divider">
          <div className="aspect-[1250/400] bg-[linear-gradient(135deg,#e7f3ff,#dbe7f6)]" />
          <div className="flex items-end gap-4 px-6">
            <span className="-mt-12 grid h-[120px] w-[120px] shrink-0 place-items-center rounded-full bg-btn text-muted ring-4 ring-card">
              <FlagIcon width={48} height={48} />
            </span>
            <div className="min-w-0 pb-2">
              <p className={`truncate text-[28px] font-bold leading-tight ${name.trim() ? "" : "text-muted/60"}`}>{name.trim() || "Page name"}</p>
              <p className="text-[15px] font-semibold text-muted">0 followers</p>
            </div>
          </div>
          <div className="mx-6 mt-4 flex gap-6 border-t border-divider pt-3 text-[15px] font-semibold text-muted">
            <span className="text-link">Posts</span>
            <span>About</span>
            <span>Followers</span>
            <span>Photos</span>
          </div>
          <div className="mt-3 grid gap-4 bg-wash p-4 md:grid-cols-[300px_1fr]">
            <div className="rounded-lg bg-card p-3">
              <p className="text-[20px] font-bold">Intro</p>
              {bio.trim() ? <p className="mt-2 text-center text-[15px]">{bio.trim()}</p> : <span className="mt-3 block h-3 w-4/5 rounded-full bg-btn" />}
              <p className="mt-3 flex items-center gap-2 text-[15px] text-muted">
                <FlagIcon width={18} height={18} />
                <span>
                  <b className="font-semibold text-text">Page</b> · {category.trim() || "Category"}
                </span>
              </p>
            </div>
            <div className="space-y-3">
              <div className="h-[72px] rounded-lg bg-card" />
              <div className="h-[160px] rounded-lg bg-card" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
