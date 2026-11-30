export function Badge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={`absolute flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-red px-[5px] text-[12px] font-semibold leading-none text-white ${className ?? ""}`}
    >
      {count > 19 ? "20+" : count}
    </span>
  );
}
