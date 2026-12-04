export function NoResults() {
  return (
    <section className="rounded-lg bg-card p-6 text-center shadow-card">
      <p className="text-[20px] font-bold">We didn&apos;t find any results</p>
      <p className="mt-1 text-[15px] text-muted">Make sure everything is spelled correctly or try different keywords.</p>
    </section>
  );
}
