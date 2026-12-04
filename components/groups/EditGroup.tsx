"use client";

import { useState, useTransition } from "react";
import { editGroup } from "@/app/(app)/groups/actions";
import { CloseIcon } from "@/components/icons";

type Editable = { id: string; name: string; description: string | null; privacy: string };

const box = "mt-1 w-full rounded-md border border-divider bg-card px-3 text-[15px] outline-none focus:border-blue";

export function EditGroup({ group, onClose }: { group: Editable; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-label="Edit group"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          start(async () => {
            const problem = await editGroup(group.id, form);
            setError(problem);
            if (!problem) onClose();
          });
        }}
        className="animate-pop w-full max-w-[548px] rounded-lg bg-card shadow-menu"
      >
        <div className="relative border-b border-divider py-4 text-center">
          <h2 className="text-[20px] font-bold">Edit group</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <div className="space-y-4 p-4">
          <label className="block">
            <span className="text-[13px] text-muted">Name</span>
            <input name="name" defaultValue={group.name} maxLength={75} required className={`${box} h-10`} />
          </label>
          <label className="block">
            <span className="text-[13px] text-muted">Description</span>
            <textarea name="description" defaultValue={group.description ?? ""} maxLength={1000} rows={4} className={`${box} resize-none py-2`} />
          </label>
          <label className="block">
            <span className="text-[13px] text-muted">Privacy</span>
            <select name="privacy" defaultValue={group.privacy} className={`${box} h-10`}>
              {group.privacy === "public" && <option value="public">Public</option>}
              <option value="private">Private</option>
            </select>
            {group.privacy === "private" && <span className="mt-1 block text-[13px] text-muted">Private groups can&apos;t be changed to public.</span>}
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
