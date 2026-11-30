import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: { absolute: `Sign up for ${BRAND} | ${BRAND}` } };

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,#fbf3ee_0%,transparent_45%),radial-gradient(ellipse_at_bottom_left,#f1eefa_0%,transparent_50%),radial-gradient(ellipse_at_bottom_right,#eaf7f1_0%,transparent_45%)] bg-[#ecf4fd] [color-scheme:light]">
      <SignupForm />
    </div>
  );
}
