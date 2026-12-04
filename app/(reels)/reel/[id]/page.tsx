import { ReelsPage } from "@/components/reels/ReelsPage";

export default function Reel({ params }: { params: Promise<{ id: string }> }) {
  return <ReelsPage id={params.then((p) => p.id)} />;
}
