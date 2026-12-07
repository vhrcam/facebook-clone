"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/components/icons";
import { BackIcon } from "./icons";

const round = "absolute grid h-9 w-9 place-items-center rounded-full bg-btn text-icon hover:bg-press";

type Props = { title: ReactNode; onClose: () => void; onBack?: () => void; width?: number; full?: boolean; children: ReactNode };

export function Dialog({ title, onClose, onBack, width = 500, full, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-overlay ${full ? "md:p-4" : "p-4"}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        className={`flex w-full animate-pop flex-col bg-card shadow-menu ${full ? "h-dvh md:h-auto md:max-h-[calc(100vh-32px)] md:max-w-[var(--dialog-w)] md:rounded-lg" : "max-h-[calc(100vh-32px)] rounded-lg"}`}
        style={full ? ({ "--dialog-w": `${width}px` } as CSSProperties) : { maxWidth: width }}
      >
        <div className="relative flex h-[60px] shrink-0 items-center justify-center border-b border-line px-16">
          {onBack && (
            <button type="button" aria-label="Back" onClick={onBack} className={`${round} left-4`}>
              <BackIcon />
            </button>
          )}
          <h2 className="truncate text-xl font-bold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className={`${round} right-4`}>
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Confirm({ title, body, action, cancel = "Cancel", onConfirm, onClose }: { title: string; body: string; action: string; cancel?: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose} width={548}>
      <p className="px-4 pt-4 text-[15px]">{body}</p>
      <div className="flex justify-end gap-2 p-4">
        <button type="button" onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
          {cancel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="h-9 min-w-[100px] rounded-md bg-blue px-4 text-[15px] font-semibold text-white hover:bg-blue-hover"
        >
          {action}
        </button>
      </div>
    </Dialog>
  );
}
