import type { Metadata } from "next";
import { Suspense } from "react";
import { myReports } from "@/lib/reports";
import { currentUser } from "@/lib/session";
import { fbFull } from "@/lib/time";

export const metadata: Metadata = { title: "Support Inbox" };

async function Reports() {
  const me = await currentUser();
  const reports = await myReports(me.id);
  if (!reports.length)
    return <p className="py-10 text-center text-[17px] font-semibold text-muted">You haven&apos;t reported any problems.</p>;
  return (
    <ul className="divide-y divide-divider">
      {reports.map((r) => (
        <li key={r.id} className="py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px] font-semibold">Problem report</p>
            <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[13px] font-semibold text-link">Received</span>
          </div>
          <p className="mt-1 whitespace-pre-line text-[15px]">{r.text}</p>
          <p className="mt-1 text-[13px] text-muted">
            {fbFull(r.at)}
            {r.page && ` · Sent from ${r.page}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function SupportInbox() {
  return (
    <main className="mx-auto max-w-[680px] px-4 py-6">
      <h1 className="text-[24px] font-bold">Support Inbox</h1>
      <p className="text-[15px] text-muted">Problems you&apos;ve reported from the Report a problem menu.</p>
      <section className="mt-4 rounded-lg bg-card px-4 py-1 shadow-card">
        <Suspense fallback={<div className="h-24" />}>
          <Reports />
        </Suspense>
      </section>
    </main>
  );
}
