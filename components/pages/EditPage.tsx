"use client";

import { useState, useTransition } from "react";
import { editPage } from "@/app/(app)/pages/actions";
import { CloseIcon } from "@/components/icons";
import { PAGE_CATEGORIES } from "./CreatePage";

export type EditablePage = {
  id: string;
  slug: string;
  name: string;
  category: string;
  bio: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  price: string | null;
};

const box = "mt-1 w-full rounded-md border border-divider bg-card px-3 text-[15px] outline-none focus:border-blue";

function Field({ label, name, value, max, type = "text", placeholder }: { label: string; name: string; value: string | null; max: number; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-[13px] text-muted">{label}</span>
      <input name={name} type={type} defaultValue={value ?? ""} maxLength={max} placeholder={placeholder} className={`${box} h-10`} />
    </label>
  );
}

export function EditPage({ page, onClose }: { page: EditablePage; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-label="Edit Page"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          start(async () => {
            const problem = await editPage(page.id, form);
            setError(problem);
            if (!problem) onClose();
          });
        }}
        className="animate-pop flex max-h-[90vh] w-full max-w-[548px] flex-col rounded-lg bg-card shadow-menu"
      >
        <div className="relative border-b border-divider py-4 text-center">
          <h2 className="text-[20px] font-bold">Edit Page</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <div className="thin-scrollbar space-y-4 overflow-y-auto p-4">
          <Field label="Page name" name="name" value={page.name} max={75} />
          <label className="block">
            <span className="text-[13px] text-muted">Category</span>
            <input name="category" defaultValue={page.category} maxLength={60} list="edit-page-categories" className={`${box} h-10`} />
            <datalist id="edit-page-categories">
              {PAGE_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className="block">
            <span className="text-[13px] text-muted">Bio</span>
            <textarea name="bio" defaultValue={page.bio ?? ""} maxLength={255} rows={3} className={`${box} resize-none py-2`} />
          </label>
          <h3 className="pt-2 text-[17px] font-semibold">Contact info</h3>
          <Field label="Address" name="address" value={page.address} max={200} placeholder="Street, city, state" />
          <Field label="Phone" name="phone" value={page.phone} max={40} type="tel" />
          <Field label="Email" name="email" value={page.email} max={120} type="email" />
          <Field label="Website" name="website" value={page.website} max={200} placeholder="example.com" />
          <h3 className="pt-2 text-[17px] font-semibold">Details</h3>
          <Field label="Hours" name="hours" value={page.hours} max={120} placeholder="Mon-Fri 7 AM-6 PM" />
          <label className="block">
            <span className="text-[13px] text-muted">Price range</span>
            <select name="price" defaultValue={page.price ?? ""} className={`${box} h-10`}>
              <option value="">Not set</option>
              <option value="$">$</option>
              <option value="$$">$$</option>
              <option value="$$$">$$$</option>
              <option value="$$$$">$$$$</option>
            </select>
          </label>
        </div>
        <div className="border-t border-divider p-4">
          {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
          <button disabled={pending} className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
