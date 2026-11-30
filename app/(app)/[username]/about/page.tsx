import { Suspense } from "react";
import { CakeIcon, HeartIcon, HouseIcon, PinIcon, SchoolIcon, WorkIcon } from "@/components/icons";
import { loadProfile } from "@/components/profile/data";
import { card, relationshipLine } from "@/components/profile/IntroCards";
import { fbDate } from "@/lib/time";

type Props = { params: Promise<{ username: string }> };

const SECTIONS = ["Overview", "Work and education", "Places lived", "Contact and basic info", "Family and relationships"];

function Item({ icon, title, sub }: { icon: React.ReactNode; title: React.ReactNode; sub?: string }) {
  return (
    <li className="flex items-start gap-3 py-2">
      <span className="mt-0.5 text-muted">{icon}</span>
      <span className="text-[15px]">
        {title}
        {sub && <span className="block text-[13px] text-muted">{sub}</span>}
      </span>
    </li>
  );
}

async function About({ params }: Props) {
  const { profile } = await loadProfile((await params).username);
  const gender = profile.gender === "male" ? "Male" : profile.gender === "female" ? "Female" : "Custom";
  return (
    <section className={`${card} flex flex-col p-0 md:flex-row`}>
      <nav className="border-b border-divider p-2 md:w-[300px] md:border-b-0 md:border-r">
        <h2 className="px-2 py-3 text-[20px] font-bold">About</h2>
        {SECTIONS.map((s, i) => (
          <span
            key={s}
            className={`block rounded-md px-2 py-2 text-[15px] font-semibold ${i ? "text-muted hover:bg-hover" : "bg-blue-wash text-link"}`}
          >
            {s}
          </span>
        ))}
      </nav>
      <ul className="flex-1 p-6">
        {profile.work && <Item icon={<WorkIcon width={24} height={24} />} title={profile.work === "Retired" ? "Retired" : `Works at ${profile.work.replace(/^.* at /, "")}`} sub={profile.work.includes(" at ") ? profile.work.split(" at ")[0] : undefined} />}
        {profile.school && <Item icon={<SchoolIcon width={24} height={24} />} title={`Studied at ${profile.school}`} />}
        {profile.city && <Item icon={<PinIcon width={24} height={24} />} title={`Lives in ${profile.city}`} />}
        {profile.hometown && <Item icon={<HouseIcon width={24} height={24} />} title={`From ${profile.hometown}`} />}
        {profile.relationship && <Item icon={<HeartIcon width={24} height={24} />} title={relationshipLine(profile)} />}
        <Item icon={<CakeIcon width={24} height={24} />} title={fbDate(profile.birthday)} sub="Birthday" />
        <Item icon={<span className="block w-6 text-center text-[17px]">⚥</span>} title={gender} sub="Gender" />
      </ul>
    </section>
  );
}

export default function AboutPage({ params }: Props) {
  return (
    <Suspense fallback={<section className={`${card} h-80`} />}>
      <About params={params} />
    </Suspense>
  );
}
