import type { Metadata } from "next";

export const metadata: Metadata = { title: "Groups" };

export default function GroupsFeed() {
  return (
    <div className="mx-auto max-w-[680px] px-4 py-6">
      <h2 className="mb-3 text-[17px] font-semibold text-muted">Recent activity</h2>
    </div>
  );
}
