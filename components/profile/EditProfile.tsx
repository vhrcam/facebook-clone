"use client";

import { useState, useTransition } from "react";
import { updateDetails } from "@/app/(app)/[username]/actions";
import { saveRelationship } from "@/app/(app)/[username]/relationship-actions";
import { CloseIcon, PencilIcon } from "@/components/icons";
import { RelationshipFields, type Friend, type Relationship } from "./RelationshipFields";

type Details = Relationship & { bio: string | null; city: string | null; hometown: string | null; work: string | null; school: string | null };

const FIELDS = [
  ["city", "Current city"],
  ["hometown", "Hometown"],
  ["work", "Workplace"],
  ["school", "College"],
] as const;

export function EditProfile({ details, friends, trigger = "button" }: { details: Details; friends: Friend[]; trigger?: "button" | "icon" }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = (form: FormData) =>
    start(async () => {
      const [status, partner, since] = ["relationship", "partner", "since"].map((k) => String(form.get(k) ?? ""));
      const named = (details.partner ?? details.pendingPartner)?.id ?? "";
      const changed = status !== (details.relationship ?? "") || partner !== named || since !== (details.relationshipSince ?? "");
      await updateDetails(form);
      const problem = changed ? await saveRelationship(status, partner, since) : null;
      setError(problem);
      if (!problem) setOpen(false);
    });
  return (
    <>
      {trigger === "button" ? (
        <button onClick={() => setOpen(true)} className="flex h-9 items-center gap-1.5 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
          <PencilIcon width={16} height={16} />
          Edit profile
        </button>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Edit details" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-hover">
          <PencilIcon width={20} height={20} />
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4" onClick={() => setOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              save(new FormData(e.currentTarget));
            }}
            className="animate-pop thin-scrollbar max-h-full w-full max-w-[700px] overflow-y-auto rounded-lg bg-card shadow-menu"
          >
            <div className="relative border-b border-divider py-4 text-center">
              <h2 className="text-[20px] font-bold">Edit profile</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
                <CloseIcon width={18} height={18} />
              </button>
            </div>
            <div className="space-y-5 p-4">
              <label className="block">
                <span className="text-[20px] font-bold">Bio</span>
                <textarea
                  name="bio"
                  defaultValue={details.bio ?? ""}
                  maxLength={101}
                  rows={3}
                  placeholder="Describe who you are"
                  className="mt-2 w-full resize-none rounded-lg bg-input p-3 text-center text-[15px] outline-none placeholder:text-muted"
                />
              </label>
              <div>
                <span className="text-[20px] font-bold">Customize your intro</span>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {FIELDS.map(([name, label]) => (
                    <label key={name} className="block">
                      <span className="text-[13px] text-muted">{label}</span>
                      <input
                        name={name}
                        defaultValue={details[name] ?? ""}
                        className="mt-1 h-10 w-full rounded-md border border-divider bg-card px-3 text-[15px] outline-none focus:border-blue"
                      />
                    </label>
                  ))}
                </div>
              </div>
              <RelationshipFields current={details} friends={friends} />
            </div>
            <div className="border-t border-divider p-4">
              {error && <p className="mb-2 text-[13px] text-red">{error}</p>}
              <button disabled={pending} className="h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
