"use client";

import Link from "next/link";
import { useActionState, type ReactNode, type SelectHTMLAttributes } from "react";
import { signUp, type SignUpState } from "@/app/signup/actions";
import { ChevronDown, ChevronLeft, HelpIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import { loadPage } from "./loadPage";
import { MetaLogo } from "./MetaLogo";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = Array.from({ length: 121 }, (_, i) => 2026 - i);

const box = (error?: string) =>
  `h-[60px] w-full rounded-2xl border bg-transparent px-4 text-[16px] text-[#111112] outline-none placeholder:text-[#626a6e] focus:border-[#0064e0] focus:ring-1 focus:ring-[#0064e0] ${
    error ? "border-[#e41e3f]" : "border-[#c9d1da]"
  }`;

function Select({ error, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { error?: string; children: ReactNode }) {
  return (
    <div className="relative flex-1">
      <select {...props} className={`${box(error)} appearance-none pr-10 invalid:text-[#626a6e]`}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#111112]" width={22} height={22} />
    </div>
  );
}

function Label({ children, help }: { children: ReactNode; help?: boolean }) {
  return (
    <p className="mb-2 mt-5 flex items-center gap-1.5 text-[17px] font-medium text-[#111112]">
      {children}
      {help && <HelpIcon width={22} height={22} className="text-[#111112]" />}
    </p>
  );
}

const FieldError = ({ text }: { text?: string }) => (text ? <p className="mt-1.5 text-[13px] text-[#e41e3f]">{text}</p> : null);

async function submit(state: SignUpState, form: FormData) {
  const result = await signUp(state, form);
  return result?.done ? loadPage("/") : result;
}

export function SignupForm() {
  const [state, action, pending] = useActionState(submit, null);
  const v = state?.values ?? {};
  const e = state?.errors ?? {};
  return (
    <form action={action} className="mx-auto w-full max-w-[560px] px-4 pb-10 pt-8" key={JSON.stringify(v)}>
      <Link href="/" aria-label="Back" className="inline-block text-[#111112]">
        <ChevronLeft width={24} height={24} />
      </Link>
      <MetaLogo className="mt-3" />
      <h1 className="mt-2 text-[24px] font-semibold leading-tight text-[#111112]">Get started on {BRAND} with a Meta Account</h1>
      <p className="mt-1 text-[15px] text-[#111112]">
        A Meta Account lets you access multiple Meta technologies, like {BRAND}, easily and securely.
      </p>

      <Label>Name</Label>
      <div className="flex gap-3">
        <input name="first" placeholder="First name" defaultValue={v.first} autoComplete="given-name" className={box(e.name && !v.first ? e.name : undefined)} />
        <input name="last" placeholder="Last name" defaultValue={v.last} autoComplete="family-name" className={box(e.name && !v.last ? e.name : undefined)} />
      </div>
      <FieldError text={e.name} />

      <Label help>Birthday</Label>
      <div className="flex gap-4">
        <Select name="month" defaultValue={v.month ?? ""} required error={e.birthday}>
          <option value="" disabled>Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </Select>
        <Select name="day" defaultValue={v.day ?? ""} required error={e.birthday}>
          <option value="" disabled>Day</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={i + 1}>{i + 1}</option>
          ))}
        </Select>
        <Select name="year" defaultValue={v.year ?? ""} required error={e.birthday}>
          <option value="" disabled>Year</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>
      </div>
      <FieldError text={e.birthday} />

      <Label help>Gender</Label>
      <Select name="gender" defaultValue={v.gender ?? ""} required error={e.gender}>
        <option value="" disabled>Select your gender</option>
        <option value="female">Female</option>
        <option value="male">Male</option>
        <option value="custom">More options</option>
      </Select>
      <FieldError text={e.gender} />

      <Label>Mobile number or email</Label>
      <input name="email" placeholder="Mobile number or email" defaultValue={v.email} autoComplete="email" className={box(e.email)} />
      <FieldError text={e.email} />
      <p className="mt-2 text-[15px] text-[#111112]">
        You may receive notifications from us. <span className="font-semibold text-[#0064e0]">Learn why we ask for your contact information</span>
      </p>

      <Label>Password</Label>
      <input name="password" type="password" placeholder="Password" autoComplete="new-password" className={box(e.password)} />
      <FieldError text={e.password} />

      <div className="mt-8 space-y-3 text-[15px] text-[#111112]">
        <p>
          People who use our service may have uploaded your contact information to {BRAND}. <span className="font-semibold text-[#0064e0]">Learn more</span>.
        </p>
        <p>
          By tapping Submit, you agree to create an account and to {BRAND}&apos;s <span className="font-semibold text-[#0064e0]">Terms</span>,{" "}
          <span className="font-semibold text-[#0064e0]">Privacy Policy</span> and <span className="font-semibold text-[#0064e0]">Cookies Policy</span>.
        </p>
        <p>
          The <span className="font-semibold text-[#0064e0]">Privacy Policy</span> describes the ways we can use the information we collect when you
          create an account. For example, we use this information to provide, personalize and improve our products, including ads.
        </p>
      </div>

      <button disabled={pending} className="mt-5 h-11 w-full rounded-full bg-[#0064e0] text-[15px] font-medium text-white hover:bg-[#0057c2] disabled:opacity-60">
        Submit
      </button>
      <Link href="/login" className="mt-3 flex h-11 w-full items-center justify-center rounded-full bg-[#dfe6ee]/80 text-[15px] font-medium text-[#111112] hover:bg-[#d4dde7]">
        I already have an account
      </Link>
    </form>
  );
}
