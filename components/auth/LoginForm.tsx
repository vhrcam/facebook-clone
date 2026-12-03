"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/login/actions";
import { BRAND } from "@/lib/brand";
import { Field } from "./Field";
import { loadPage } from "./loadPage";
import { MetaLogo } from "./MetaLogo";

async function submit(state: SignInState, form: FormData) {
  const result = await signIn(state, form);
  return result?.next ? loadPage(result.next) : result;
}

export function LoginForm({ next = "/" }: { next?: string }) {
  const [state, action, pending] = useActionState(submit, null);
  const error = state?.error;
  return (
    <form action={action} className="w-full max-w-[546px]">
      <h1 className="mb-4 text-[17px] font-semibold text-[#111112]">Log into {BRAND}</h1>
      <input type="hidden" name="next" value={next} />
      <Field
        label="Email or mobile number"
        name="email"
        type="text"
        autoComplete="username"
        autoFocus
        defaultValue={state?.email}
        error={error?.field === "email" ? error.message : undefined}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        className="mt-3"
        error={error?.field === "password" ? error.message : undefined}
      />
      <button
        disabled={pending}
        className="mt-6 h-11 w-full rounded-full bg-[#0064e0] text-[15px] font-medium text-white transition-colors hover:bg-[#0057c2] disabled:opacity-60"
      >
        Log in
      </button>
      <p className="mt-6 text-center">
        <span className="text-[15px] font-medium text-[#111112] hover:underline">Forgot password?</span>
      </p>
      <Link
        href="/signup"
        className="mt-[60px] flex h-11 w-full items-center justify-center rounded-full border border-[#0064e0] text-[15px] font-medium text-[#0064e0] transition-colors hover:bg-[#0064e0]/5"
      >
        Create new account
      </Link>
      <MetaLogo className="mx-auto mt-6" />
    </form>
  );
}

export function LoginFormWithNext() {
  const next = useSearchParams().get("next") ?? "/";
  return <LoginForm next={next} />;
}
