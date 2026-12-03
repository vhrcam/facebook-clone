import { Suspense } from "react";
import { CakeIcon, HeartIcon, HouseIcon, PinIcon, SchoolIcon, WorkIcon } from "@/components/icons";
import { AboutSections, type AboutItem } from "@/components/profile/AboutSections";
import { loadProfile } from "@/components/profile/data";
import { card, relationshipLine } from "@/components/profile/IntroCards";
import { fbDate } from "@/lib/time";

type Props = { params: Promise<{ username: string }> };

const size = { width: 24, height: 24 };

async function About({ params }: Props) {
  const { profile } = await loadProfile((await params).username);
  const [job, place] = profile.work?.includes(" at ") ? profile.work.split(" at ") : [undefined, profile.work];
  const gender = profile.gender === "male" ? "Male" : profile.gender === "female" ? "Female" : "Custom";
  const has = (value: unknown, item: AboutItem) => (value ? [item] : []);
  const work = [
    ...has(profile.work, { key: "work", icon: <WorkIcon {...size} />, title: profile.work === "Retired" ? "Retired" : `Works at ${place}`, sub: job }),
    ...has(profile.school, { key: "school", icon: <SchoolIcon {...size} />, title: `Studied at ${profile.school}` }),
  ];
  const places = [
    ...has(profile.city, { key: "city", icon: <PinIcon {...size} />, title: `Lives in ${profile.city}`, sub: "Current city" }),
    ...has(profile.hometown, { key: "hometown", icon: <HouseIcon {...size} />, title: `From ${profile.hometown}`, sub: "Hometown" }),
  ];
  const basics = [
    { key: "birthday", icon: <CakeIcon {...size} />, title: fbDate(profile.birthday), sub: "Birthday" },
    { key: "gender", icon: <span className="block w-6 text-center text-[17px]">⚥</span>, title: gender, sub: "Gender" },
  ];
  const family = has(profile.relationship, { key: "relationship", icon: <HeartIcon {...size} />, title: relationshipLine(profile) });
  return (
    <section className={`${card} flex flex-col p-0 md:flex-row`}>
      <AboutSections
        sections={[
          { title: "Overview", items: [...work, ...places, ...family], empty: "No details to show" },
          { title: "Work and education", items: work, empty: "No workplaces or schools to show" },
          { title: "Places lived", items: places, empty: "No places to show" },
          { title: "Contact and basic info", items: basics, empty: "" },
          { title: "Family and relationships", items: family, empty: "No relationship info to show" },
        ]}
      />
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
