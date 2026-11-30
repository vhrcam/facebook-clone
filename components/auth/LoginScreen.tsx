import Image from "next/image";
import { Suspense } from "react";
import { FLogo } from "@/components/Logo";
import { MarketplaceIcon } from "@/components/icons";
import { BRAND } from "@/lib/brand";
import { LoginForm, LoginFormWithNext } from "./LoginForm";

const LANGUAGES = ["English (US)", "Español", "Français (France)", "中文(简体)", "العربية", "Português (Brasil)", "Italiano", "More languages..."];
const LINKS = [
  "Sign Up", "Log In", "Messenger", `${BRAND} Lite`, "Video", "Meta Pay", "Meta Store", "Meta Quest", "Ray-Ban Meta", "Meta AI",
  "Instagram", "Threads", "Privacy Policy", "Privacy Center", "About", "Create ad", "Create Page", "Developers", "Careers",
  "Cookies", "Ad choices", "Terms", "Help", "Contact Uploading & Non-Users",
];

function Collage() {
  return (
    <div className="relative h-[540px] w-[470px]" aria-hidden>
      <div className="absolute left-[35px] top-[93px] h-[197px] w-[170px] overflow-hidden rounded-xl border-4 border-white shadow-[0_4px_18px_rgba(0,0,0,0.12)]">
        <Image src="/login/plant.jpg" alt="" fill sizes="170px" className="object-cover" />
        <span className="absolute left-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-md bg-white text-[#0866ff]">
          <MarketplaceIcon filled width={18} height={18} />
        </span>
      </div>
      <div className="absolute left-[200px] top-0 h-[400px] w-[226px] overflow-hidden rounded-2xl border-4 border-white shadow-[0_6px_24px_rgba(0,0,0,0.14)]">
        <Image src="/login/story.jpg" alt="" fill sizes="226px" className="object-cover" />
        <span className="absolute inset-x-4 top-4 h-[3px] rounded-full bg-white/50">
          <span className="block h-full w-2/5 rounded-full bg-white" />
        </span>
        <span className="absolute bottom-6 left-4 right-4 flex items-center gap-2">
          <span className="h-6 flex-1 rounded-full border-2 border-white" />
          <span className="h-6 w-6 rounded-full border-2 border-white" />
          <span className="h-6 w-6 rounded-full border-2 border-white" />
        </span>
      </div>
      <span className="absolute left-[370px] top-[48px] flex items-center gap-1 rounded-lg bg-[#7b61ff] px-2 py-1 text-[15px] font-semibold text-white shadow">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden>
          <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm.9 4v3.6l2.6 2.6-1.3 1.3-3.1-3.2V6z" />
        </svg>
        16:45
      </span>
      <div className="absolute left-[80px] top-[248px] h-[245px] w-[167px] rounded-xl bg-white p-3 shadow-[0_6px_24px_rgba(0,0,0,0.14)]">
        <span className="grid h-6 w-6 place-items-center rounded-md bg-[#0866ff] text-white">
          <svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor" aria-hidden>
            <path d="m10 2.5 2.3 4.8 5.2.7-3.8 3.6 1 5.2L10 14.3l-4.7 2.5 1-5.2L2.5 8l5.2-.7z" />
          </svg>
        </span>
        <div className="relative mt-3 h-[140px] overflow-hidden rounded-md">
          <Image src="/login/post.jpg" alt="" fill sizes="143px" className="object-cover" />
        </div>
        <span className="mt-3 block h-2.5 w-full rounded-full bg-[#e4e6eb]" />
        <span className="mt-2 block h-2.5 w-2/3 rounded-full bg-[#e4e6eb]" />
      </div>
      <div className="absolute left-[205px] top-[390px] h-[132px] w-[132px] rounded-full border-4 border-[#0866ff] bg-white p-1">
        <Image src="/login/pet.jpg" alt="" width={116} height={116} className="h-full w-full rounded-full object-cover" />
      </div>
      <Image src="/reactions/haha.svg" alt="" width={56} height={56} className="absolute left-0 top-[34px] drop-shadow-md" />
      <Image src="/reactions/love.svg" alt="" width={66} height={66} className="absolute left-[400px] top-[296px] drop-shadow-md" />
    </div>
  );
}

export function LoginScreen({ readNext = false }: { readNext?: boolean }) {
  return (
    <div className="min-h-screen bg-white text-[#111112] [color-scheme:light]">
      <div className="flex min-h-[calc(100vh-72px)] flex-col lg:min-h-[830px] lg:flex-row">
        <section className="relative hidden flex-[0_0_55%] overflow-hidden lg:block">
          <FLogo size={60} className="absolute left-[46px] top-[46px]" />
          <div className="absolute left-[34%] top-[150px]">
            <Collage />
          </div>
          <h2 className="absolute bottom-[50px] left-10 max-w-[250px] text-[64px] font-semibold leading-[1.04] tracking-[-0.02em]">
            Explore the things <span className="text-[#0866ff]">you&nbsp;love</span>.
          </h2>
        </section>
        <section className="flex flex-1 flex-col items-center px-4 pt-10 lg:items-start lg:border-l lg:border-[#e0e2e4] lg:px-[53px] lg:pt-[196px]">
          <FLogo size={60} className="mb-8 lg:hidden" />
          {readNext ? (
            <Suspense fallback={<LoginForm />}>
              <LoginFormWithNext />
            </Suspense>
          ) : (
            <LoginForm />
          )}
        </section>
      </div>
      <footer className="border-t border-[#e0e2e4] px-4 py-6 text-[14px] text-[#686a6e]">
        <div className="mx-auto max-w-[980px]">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2">
            {LANGUAGES.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px]">
            {LINKS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="mt-4 text-center text-[12px]">Meta © 2026</p>
        </div>
      </footer>
    </div>
  );
}
