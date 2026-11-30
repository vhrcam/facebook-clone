import Link from "next/link";

export function Unavailable() {
  return (
    <div className="mx-auto flex max-w-[500px] flex-col items-center px-4 pt-24 text-center">
      <svg viewBox="0 0 112 112" width="112" height="112" aria-hidden>
        <rect x="18" y="30" width="76" height="56" rx="8" className="fill-btn" />
        <rect x="26" y="40" width="40" height="6" rx="3" className="fill-[var(--muted)] opacity-40" />
        <rect x="26" y="52" width="60" height="6" rx="3" className="fill-[var(--muted)] opacity-40" />
        <rect x="26" y="64" width="28" height="6" rx="3" className="fill-[var(--muted)] opacity-40" />
        <circle cx="82" cy="78" r="18" className="fill-[var(--muted)]" />
        <path d="M75 71l14 14M89 71L75 85" stroke="var(--card)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h2 className="mt-4 text-[20px] font-bold text-muted">This content isn&apos;t available right now</h2>
      <p className="mt-2 text-[17px] text-muted">
        When this happens, it&apos;s usually because the owner only shared it with a small group of people, changed who can see it or it&apos;s
        been deleted.
      </p>
      <Link href="/" className="mt-6 rounded-md bg-blue px-6 py-2 text-[15px] font-semibold text-white hover:bg-blue-hover">
        Go to News Feed
      </Link>
      <Link href="/" className="mt-4 text-[17px] font-semibold text-link hover:underline">
        Go back
      </Link>
      <span className="mt-4 text-[17px] font-semibold text-link">Visit Help Center</span>
    </div>
  );
}
