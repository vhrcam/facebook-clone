"use client";

import { useState, useTransition } from "react";
import { ChevronRight } from "@/components/icons";
import type { FormState } from "@/app/(app)/settings/actions";

type Field = { name: string; label: string; value: string; type?: string; prefix?: string };

export function EditRow({
  label,
  value,
  fields,
  action,
  note,
}: {
  label: string;
  value: string;
  fields: Field[];
  action: (state: FormState, form: FormData) => Promise<FormState>;
  note?: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const submit = (form: FormData) =>
    start(async () => {
      const result = await action(null, form);
      setError(result?.error);
      if (!result?.error) setOpen(false);
    });

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover">
        <span className="flex-1">
          <span className="block text-[15px] font-semibold">{label}</span>
          <span className="block text-[15px] text-muted">{value}</span>
        </span>
        <ChevronRight width={20} height={20} className="text-muted" />
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget));
      }}
      className="space-y-3 bg-input/50 px-4 py-3"
    >
      <p className="text-[15px] font-semibold">{label}</p>
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className="text-[13px] text-muted">{f.label}</span>
          <span className="mt-1 flex h-10 items-center rounded-md border border-divider bg-card px-3 focus-within:border-blue">
            {f.prefix && <span className="text-[15px] text-muted">{f.prefix}</span>}
            <input name={f.name} type={f.type ?? "text"} defaultValue={f.value} className="h-full w-full bg-transparent text-[15px] outline-none" />
          </span>
        </label>
      ))}
      {note && <p className="text-[13px] text-muted">{note}</p>}
      {error && <p className="text-[13px] text-red">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => {
            setOpen(false);
            setError(undefined);
          }} className="h-9 rounded-md bg-btn px-4 text-[15px] font-semibold hover:bg-press">
          Cancel
        </button>
        <button disabled={pending} className="h-9 rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
          Save changes
        </button>
      </div>
    </form>
  );
}
