"use client";

import { CloseIcon } from "@/components/icons";

export function Confirm({ title, body, action, pending, onConfirm, onClose }: { title: string; body: string; action: string; pending?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4" onClick={onClose}>
      <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} className="animate-pop w-full max-w-[548px] rounded-lg bg-card shadow-menu">
        <div className="relative border-b border-divider py-4 text-center">
          <h2 className="text-[20px] font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        <p className="p-4 text-[15px]">{body}</p>
        <div className="flex justify-end gap-2 px-4 pb-4">
          <button onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
            Cancel
          </button>
          <button disabled={pending} onClick={onConfirm} className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60">
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}
