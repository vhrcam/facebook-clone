export function MetaLogo({ className, themed }: { className?: string; themed?: boolean }) {
  return (
    <div className={`flex w-fit items-center gap-1 ${className ?? ""}`} aria-label="Meta">
      <svg viewBox="0 0 40 20" width="20" height="10" fill="none" stroke="#0064e0" strokeWidth="4.5" strokeLinecap="round" aria-hidden>
        <path d="M6 16c-2.5 0-3.5-3-3.5-6S4 3 7 3c4 0 7.5 8 11 11.5C20 16.5 22 17 24 17c4 0 6-3 6-7.5S28 3 25 3c-3.5 0-6.5 6-9 9.5-2.6 3.5-5.5 3.5-10 3.5" />
      </svg>
      <span className={`text-[15px] font-semibold tracking-tight ${themed ? "text-text" : "text-[#1c2b33]"}`}>Meta</span>
    </div>
  );
}
