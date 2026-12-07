import type { Metadata } from "next";
import { CreatePage } from "@/components/pages/CreatePage";

export const metadata: Metadata = { title: "Create a Page" };

export default function CreatePagePage() {
  return <CreatePage />;
}
