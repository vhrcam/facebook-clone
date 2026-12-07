"use client";

import { useState } from "react";
import { ChevronRight } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import { Dialog } from "./Dialog";

export const REPORT_REASONS = [
  "I just don't like it",
  "Bullying or unwanted contact",
  "Violence, hate or exploitation",
  "Nudity or sexual activity",
  "Selling or promoting restricted items",
  "Scam, fraud or spam",
  "False information",
  "Intellectual property",
];

type Props = { what: string; who: string; reasons?: string[]; thanks?: boolean; onSubmit: (reason: string) => void; onClose: () => void };

export function ReportDialog({ what, who, reasons = REPORT_REASONS, thanks, onSubmit, onClose }: Props) {
  const [reason, setReason] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <Dialog title="Report" onClose={onClose} onBack={reason && !sent ? () => setReason(null) : undefined}>
      {sent ? (
        <div className="p-4">
          <h3 className="text-[17px] font-bold">Thanks for letting us know</h3>
          <p className="mt-1 text-[15px] text-muted">Reports like yours help us keep {BRAND} safe.</p>
          <button type="button" onClick={onClose} className="mt-4 h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover">
            Done
          </button>
        </div>
      ) : reason ? (
        <div className="p-4">
          <h3 className="text-[17px] font-bold">{reason}</h3>
          <p className="mt-1 text-[15px] text-muted">
            We&apos;ll review this {what} and take action if it goes against our Community Standards. We won&apos;t let {who} know who reported it.
          </p>
          <button
            type="button"
            onClick={() => {
              onSubmit(reason);
              if (thanks) setSent(true);
              else onClose();
            }}
            className="mt-4 h-9 w-full rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover"
          >
            Submit
          </button>
        </div>
      ) : (
        <div className="thin-scrollbar overflow-y-auto pb-2">
          <div className="px-4 pt-4 pb-2">
            <h3 className="text-[17px] font-bold">Why are you reporting this {what}?</h3>
            <p className="mt-1 text-[15px] text-muted">If someone is in immediate danger, get help before reporting to {BRAND}. Don&apos;t wait.</p>
          </div>
          {reasons.map((r) => (
            <button key={r} type="button" onClick={() => setReason(r)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[17px] font-medium hover:bg-hover">
              {r}
              <ChevronRight width={20} height={20} className="shrink-0 text-icon" />
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
}
