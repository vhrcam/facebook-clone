import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { ThemeChoice } from "@/components/settings/ThemeChoice";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dark mode" };

async function Choice() {
  const user = await currentUser();
  return <ThemeChoice initial={user.theme} />;
}

export default function DarkModeSettings() {
  return (
    <SettingsCard title="Dark mode" text="Adjust the appearance of Facebook to reduce glare and give your eyes a break.">
      <Suspense fallback={<div className="h-[200px]" />}>
        <Choice />
      </Suspense>
    </SettingsCard>
  );
}
