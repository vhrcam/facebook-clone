"use client";

import { useCallback, useRef, useState } from "react";
import { EmojiPicker } from "@/components/feed/Comments";
import { LikeSolid, SendIcon } from "@/components/feed/icons";
import { StickerPicker } from "@/components/feed/Stickers";
import { CloseIcon } from "@/components/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import { GalleryIcon, GifIcon, MicIcon, PlusCircleIcon, SmileSolid, StickerIcon } from "./icons";
import type { Draft } from "./useConversation";

const tool = "grid h-9 w-9 shrink-0 place-items-center rounded-full text-blue hover:bg-hover";

function grow(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
}

export function ChatComposer({
  onSend,
  onTyping,
  autoFocus,
  compact,
}: {
  onSend: (d: Draft) => void;
  onTyping: (typing: boolean) => void;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [tools, setTools] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const [stickers, setStickers] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeStickers = useCallback(() => setStickers(false), []);
  useDismiss(root, stickers, closeStickers);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const ready = !!text.trim() || files.length > 0;
  const collapsed = compact && ready && !tools;

  const submit = () => {
    if (!ready) return;
    for (const f of files) onSend({ file: f.file });
    if (text.trim()) onSend({ text: text.trim() });
    setText("");
    setFiles([]);
    setEmoji(false);
    onTyping(false);
    requestAnimationFrame(() => grow(area.current));
  };

  const insert = (e: string) => {
    const el = area.current;
    const at = el?.selectionStart ?? text.length;
    setText(text.slice(0, at) + e + text.slice(at));
    setEmoji(false);
    onTyping(true);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + e.length, at + e.length);
      grow(el);
    });
  };

  return (
    <div ref={root} className="relative flex shrink-0 items-end gap-0.5 px-1.5 py-2">
      {stickers && (
        <StickerPicker
          className="bottom-full left-1.5 mb-1"
          onPick={(id) => {
            setStickers(false);
            onSend({ sticker: id });
          }}
        />
      )}
      {collapsed ? (
        <button type="button" className={tool} aria-label="Open more actions" onClick={() => setTools(true)}>
          <PlusCircleIcon />
        </button>
      ) : (
        <>
          <button type="button" className={tool} aria-label="Send a voice clip" title="Send a voice clip">
            <MicIcon />
          </button>
          <button type="button" className={tool} aria-label="Attach a file" title="Attach a file" onClick={() => picker.current?.click()}>
            <GalleryIcon />
          </button>
          <button type="button" className={tool} aria-label="Choose a sticker" title="Choose a sticker" aria-expanded={stickers} onClick={() => setStickers(!stickers)}>
            <StickerIcon />
          </button>
          <button type="button" className={tool} aria-label="Choose a GIF" title="Choose a GIF">
            <GifIcon />
          </button>
        </>
      )}
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const picked = [...(e.target.files ?? [])].slice(0, 10).map((file) => ({ file, url: URL.createObjectURL(file) }));
          setFiles((list) => [...list, ...picked].slice(0, 10));
          e.target.value = "";
          area.current?.focus();
        }}
      />
      <div className="relative mx-1 min-w-0 flex-1 rounded-[18px] bg-input">
        {files.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-3 pt-3 pb-1">
            {files.map((f) => (
              <span key={f.url} className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => setFiles((list) => list.filter((x) => x !== f))}
                  className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full bg-card text-icon shadow-card"
                >
                  <CloseIcon width={10} height={10} />
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex items-end">
          <textarea
            ref={area}
            rows={1}
            value={text}
            autoFocus={autoFocus}
            placeholder="Aa"
            aria-label="Message"
            onChange={(e) => {
              if (!text && e.target.value) setTools(false);
              setText(e.target.value);
              onTyping(!!e.target.value.trim());
              grow(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            onBlur={() => onTyping(false)}
            className="block max-h-[100px] min-w-0 flex-1 resize-none bg-transparent py-[7px] pl-3 text-[15px] leading-5 outline-none placeholder:text-muted"
          />
          <button
            type="button"
            className="mb-0.5 mr-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-blue hover:bg-hover"
            aria-label="Choose an emoji"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setEmoji(!emoji)}
          >
            <SmileSolid />
          </button>
        </div>
        {emoji && <EmojiPicker onPick={insert} className="right-0 bottom-full mb-2" />}
      </div>
      {ready ? (
        <button type="button" className={tool} aria-label="Press enter to send" title="Press enter to send" onMouseDown={(e) => e.preventDefault()} onClick={submit}>
          <SendIcon />
        </button>
      ) : (
        <button type="button" className={tool} aria-label="Send a like" title="Send a like" onClick={() => onSend({ like: true })}>
          <LikeSolid />
        </button>
      )}
    </div>
  );
}
