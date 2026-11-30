import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: { absolute: `${BRAND} - log in or sign up` } };

export default function LoggedOut() {
  return <LoginScreen />;
}
