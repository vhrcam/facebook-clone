import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ProfileHeader, ProfileHeaderFallback } from "@/components/profile/ProfileHeader";
import { getProfile } from "@/lib/users";

type Props = { params: Promise<{ username: string }>; children: ReactNode };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfile(decodeURIComponent((await params).username));
  return { title: profile?.name ?? "Content not found" };
}

async function Header({ params }: { params: Props["params"] }) {
  return <ProfileHeader username={(await params).username} />;
}

export default function ProfileLayout({ params, children }: Props) {
  return (
    <div className="min-h-[calc(100vh-56px)]">
      <Suspense fallback={<ProfileHeaderFallback />}>
        <Header params={params} />
      </Suspense>
      <div className="mx-auto max-w-[1190px] px-4 py-4">{children}</div>
    </div>
  );
}
