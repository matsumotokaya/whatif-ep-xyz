"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IMAGINE_GUIDE_LABEL, imagineGuideVideo } from "@/lib/imagine-guide";

const WATCH: Record<string, string> = {
  en: "Watch the guide",
  ja: "紹介動画を見る",
  "zh-CN": "观看介绍视频",
  "zh-TW": "觀看介紹影片",
  ko: "소개 영상 보기",
};
const CLOSE: Record<string, string> = { en: "Close", ja: "閉じる", "zh-CN": "关闭", "zh-TW": "關閉", ko: "닫기" };

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

// Banner for the IMAGINE guide video: the poster with a play button. Opens
// the video full screen in a modal (Esc or the backdrop closes it).
export function ImagineGuideBanner({ lang, className = "" }: { lang: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const video = imagineGuideVideo(lang);
  const label = IMAGINE_GUIDE_LABEL[lang] ?? IMAGINE_GUIDE_LABEL.en;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          (window as GtagWindow).gtag?.("event", "imagine_guide_open", { placement: "menu" });
        }}
        className={`group relative block w-full overflow-hidden rounded-xl border border-white/10 bg-[#141318] text-left ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={video.poster}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
        />
        <span className="absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/10 to-transparent p-4">
          <span className="flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold tracking-[0.15em] text-[#c5afff]">
              {WATCH[lang] ?? WATCH.en}
            </span>
            <span className="text-base font-bold text-white sm:text-lg">{label}</span>
          </span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 p-3 sm:p-8"
            onClick={() => setOpen(false)}
          >
            <button
              type="button"
              aria-label={CLOSE[lang] ?? CLOSE.en}
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition-colors hover:bg-white/15 sm:right-5 sm:top-5"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <video
              src={video.src}
              poster={video.poster}
              aria-label={label}
              className="max-h-full max-w-full rounded-lg bg-black"
              controls
              autoPlay
              playsInline
              onClick={(event) => event.stopPropagation()}
            />
          </div>,
          document.body
        )}
    </>
  );
}
