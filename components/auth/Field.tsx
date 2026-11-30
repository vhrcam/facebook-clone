import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string };

export function Field({ label, error, className, ...input }: Props) {
  return (
    <div className={className}>
      <div className="relative">
        <input
          {...input}
          placeholder=" "
          aria-invalid={Boolean(error)}
          className={`peer h-[60px] w-full rounded-xl border bg-white/60 px-4 pt-5 text-[16px] text-[#111112] outline-none transition-shadow focus:border-[#0064e0] focus:ring-2 focus:ring-[#0064e0] focus:ring-offset-2 ${
            error ? "border-[#e41e3f]" : "border-[#ced0d4]"
          }`}
        />
        <label className="pointer-events-none absolute left-4 top-[11px] text-[13px] text-[#686a6e] transition-all peer-placeholder-shown:top-[19px] peer-placeholder-shown:text-[16px] peer-focus:top-[11px] peer-focus:text-[13px]">
          {label}
        </label>
      </div>
      {error && <p className="mt-1.5 px-1 text-[13px] text-[#e41e3f]">{error}</p>}
    </div>
  );
}
