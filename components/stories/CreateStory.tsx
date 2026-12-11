"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { BACKGROUNDS, backgroundOf } from "@/components/feed/backgrounds";
import { GearIcon } from "@/components/icons";
import { GalleryIcon } from "@/components/messenger/icons";
import { createStory } from "./actions";
import { StoryFrame } from "./StoryFrame";
import { StorySettings } from "./StorySettings";

type Me = { id: string; name: string; avatar: string | null };

const option = "flex h-[330px] w-[220px] flex-col items-center justify-center gap-3 rounded-lg text-[15px] font-semibold text-white shadow-card transition hover:brightness-95";
const bubble = "grid h-11 w-11 place-items-center rounded-full bg-white text-[#050505] shadow-[0_1px_4px_rgba(0,0,0,0.3)]";

export function CreateStory({ me, actions }: { me: Me; actions: ReactNode }) {
  const router = useRouter();
  const [mode, setMode] = useState<"photo" | "text" | null>(null);
  const [settings, setSettings] = useState(false);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [text, setText] = useState("");
  const [bg, setBg] = useState("ocean");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const background = backgroundOf(bg)!;
  const ready = (mode === "photo" && !!photo) || (mode === "text" && !!text.trim());

  const discard = () => {
    setMode(null);
    setPhoto(null);
    setText("");
    setError("");
  };

  const share = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    if (mode === "photo" && photo) form.set("photo", photo.file);
    else {
      form.set("text", text);
      form.set("background", bg);
    }
    const id = await createStory(form).catch(() => null);
    setBusy(false);
    if (id) router.push("/");
    else setError("Your story couldn't be shared. Please try again.");
  };

  const panel = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-1">
        <h1 className="text-[24px] font-bold">Your story</h1>
        <button type="button" aria-label="Story settings" onClick={() => setSettings(true)} className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
          <GearIcon />
        </button>
        {settings && <StorySettings onClose={() => setSettings(false)} />}
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar user={me} size={60} />
        <span className="text-[17px] font-semibold">{me.name}</span>
      </div>
      <div className="mx-4 border-t border-line" />
      {mode === "text" && (
        <div className="space-y-4 p-4">
          <textarea
            autoFocus
            value={text}
            maxLength={250}
            placeholder="Start typing"
            aria-label="Story text"
            onChange={(e) => setText(e.target.value)}
            className="h-[160px] w-full resize-none rounded-lg border border-divider bg-card p-3 text-[15px] outline-none placeholder:text-muted focus:border-blue"
          />
          <div>
            <div className="mb-2 text-[15px] font-semibold">Backgrounds</div>
            <div className="flex flex-wrap gap-2.5 rounded-lg border border-divider p-3">
              {BACKGROUNDS.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  aria-label={`${b.key} background`}
                  aria-pressed={bg === b.key}
                  onClick={() => setBg(b.key)}
                  className={`h-8 w-8 rounded-full ${bg === b.key ? "ring-2 ring-blue ring-offset-2 ring-offset-card" : ""}`}
                  style={{ background: b.bg }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      {error && <p className="px-4 pt-3 text-[13px] text-red">{error}</p>}
      {mode && (
        <div className="mt-auto flex gap-2 p-4 shadow-[0_-1px_2px_var(--shadow)]">
          <button type="button" onClick={discard} className="h-9 flex-1 rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
            Discard
          </button>
          <button
            type="button"
            onClick={share}
            disabled={!ready || busy}
            className="h-9 flex-[2] rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:bg-disabled"
          >
            {busy ? "Sharing..." : "Share to story"}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <StoryFrame panel={panel} actions={actions} stack={!!mode}>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setPhoto({ file, url: URL.createObjectURL(file) });
          setMode("photo");
        }}
      />
      {!mode ? (
        <div className="flex h-full flex-wrap items-center justify-center gap-5 p-8">
          <button type="button" onClick={() => picker.current?.click()} className={option} style={{ background: "#2374e1" }}>
            <span className={bubble}>
              <GalleryIcon />
            </span>
            Create a photo story
          </button>
          <button type="button" onClick={() => setMode("text")} className={option} style={{ background: "#c837ab" }}>
            <span className={`${bubble} text-[17px] font-bold`}>Aa</span>
            Create a text story
          </button>
        </div>
      ) : (
        <div className="flex h-full items-center justify-center p-4 md:p-8 md:pt-16">
          <div className="flex h-full max-h-[780px] w-full max-w-[900px] flex-col rounded-lg bg-card p-4 shadow-card">
            <div className="mb-3 text-[15px] font-semibold">Preview</div>
            <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg bg-[#18191a] p-4">
              <div className="relative aspect-[9/16] h-full max-w-full overflow-hidden rounded-lg">
                {mode === "photo" && photo ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt="Story preview" className="absolute inset-0 h-full w-full object-contain" />
                  </>
                ) : (
                  <div
                    className="absolute inset-0 flex items-center justify-center p-6 text-center text-[22px] font-bold leading-7 break-words"
                    style={{ background: background.bg, color: background.color }}
                  >
                    {text || "Start typing"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </StoryFrame>
  );
}
