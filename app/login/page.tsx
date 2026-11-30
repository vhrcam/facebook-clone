import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { BRAND } from "@/lib/brand";
import { viewer } from "@/lib/session";

export const metadata: Metadata = { title: { absolute: `Log into ${BRAND}` } };

async function SignedInRedirect() {
  if (await viewer()) redirect("/");
  return null;
}

export default function LoginPage() {
  return (
    <>
      <Suspense>
        <SignedInRedirect />
      </Suspense>
      <LoginScreen readNext />
    </>
  );
}
