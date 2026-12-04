import type { Metadata } from "next";
import { HelpCenter } from "@/components/shell/HelpCenter";

export const metadata: Metadata = { title: "Help Center" };

export default function Help() {
  return (
    <main>
      <HelpCenter />
    </main>
  );
}
