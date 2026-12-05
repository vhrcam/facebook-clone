import type { Metadata } from "next";
import { Suspense } from "react";
import { MobileMenu } from "@/components/shell/MobileMenu";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Menu" };

async function Menu() {
  const me = await currentUser();
  return <MobileMenu me={{ name: me.name, username: me.username, avatar: me.avatar }} />;
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="h-screen" />}>
      <Menu />
    </Suspense>
  );
}
