"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CloseIcon } from "@/components/icons";
import { reportProblem } from "./report-actions";

export function ReportDialog({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-overlay p-4" onClick={onClose}>
      <div role="dialog" aria-label="Report a problem" onClick={(e) => e.stopPropagation()} className="animate-pop w-full max-w-[548px] rounded-lg bg-card text-text shadow-menu">
        <div className="relative border-b border-divider py-4 text-center">
          <h2 className="text-[20px] font-bold">Report a problem</h2>
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-3 grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
            <CloseIcon width={18} height={18} />
          </button>
        </div>
        {sent ? (
          <div className="p-6 text-center">
            <p className="text-[17px] font-semibold">Thanks for letting us know</p>
            <p className="mt-1 text-[15px] text-muted">Your report is in your Support Inbox.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Link href="/support" onClick={onClose} className="flex h-9 items-center rounded-md bg-btn px-4 text-[15px] font-semibold hover:bg-press">
                Support Inbox
              </Link>
              <button onClick={onClose} className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover">
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <p className="text-[15px] text-muted">Please include as much info as possible. What went wrong, and what did you expect to happen?</p>
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              maxLength={5000}
              aria-label="Describe the problem"
              placeholder="Describe the problem"
              className="mt-3 w-full resize-none rounded-lg bg-input p-3 text-[15px] outline-none placeholder:text-muted"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
                Cancel
              </button>
              <button
                disabled={!text.trim() || pending}
                onClick={() => start(async () => setSent(await reportProblem(text, window.location.pathname)))}
                className="h-9 rounded-md bg-blue px-6 text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled disabled:text-muted"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
