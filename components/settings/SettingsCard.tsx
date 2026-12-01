import type { ReactNode } from "react";

export function SettingsCard({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="px-4 pb-3 pt-4">
        <h1 className="text-[20px] font-bold">{title}</h1>
        {text && <p className="mt-0.5 text-[15px] text-muted">{text}</p>}
      </div>
      <div className="divide-y divide-line border-t border-line">{children}</div>
    </section>
  );
}
