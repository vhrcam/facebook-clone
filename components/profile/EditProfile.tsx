"use client";

import { useState, useTransition } from "react";
import { updateDetails } from "@/app/(app)/[username]/actions";
import { CloseIcon, PencilIcon } from "@/components/icons";

type Details = { bio: string | null; city: string | null; hometown: string | null; work: string | null; school: string | null };

const FIELDS = [
  ["city", "Current city"],
  ["hometown", "Hometown"],
  ["work", "Workplace"],
  ["school", "College"],
] as const;

export function EditProfile({ details, trigger = "button" }: { details: Details; trigger?: "button" | "icon" }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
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
            action={(form) => start(async () => {
              await updateDetails(form);
              setOpen(false);
            })}
            className="animate-pop w-full max-w-[700px] rounded-lg bg-card shadow-menu"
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
            </div>
            <div className="border-t border-divider p-4">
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
