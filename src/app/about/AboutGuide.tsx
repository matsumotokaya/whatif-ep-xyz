"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { guide } from "./guideCopy";

interface GuideVideo {
  src: string;
  poster: string;
}

interface Props {
  products: { code: string; cover: string }[];
  /** Guide video per language; languages other than Japanese get English. */
  videos?: { en: GuideVideo; ja: GuideVideo };
}

const row = "mx-auto w-full max-w-6xl px-5 sm:px-10";
const button =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-5 py-3 text-sm font-bold transition-opacity hover:opacity-80";
const link =
  "inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4";
const heading = "text-balance text-2xl font-bold leading-snug tracking-tight sm:text-4xl";
const label = "mb-4 font-mono text-xs font-semibold tracking-[0.17em]";

export function AboutGuide({ products, videos }: Props) {
  const { lang } = useLanguage();
  const t = guide[lang];
  const [failed, setFailed] = useState(false);
  const video = videos ? (lang === "ja" ? videos.ja : videos.en) : undefined;
  return (
    <article lang={lang}>
      <section className="overflow-hidden bg-[#f2f2f6]">
        <div className={row + " grid items-center gap-2 pt-7 pb-8 md:grid-cols-2 md:gap-8 md:py-16"}>
          <div className="relative order-first md:order-last">
            <Image
              src="/img/artwork_falling/07_character_001_001.png"
              width={820}
              height={480}
              priority
              alt=""
              className="mx-auto h-36 w-full object-contain md:h-auto md:origin-left md:scale-105"
            />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter sm:text-6xl">About WHATIF</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-neutral-700">{t.intro}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href="#wallpapers" className={button + " bg-[#ffcc38] text-black"}>
                {t.shop} · $1 ↓
              </a>
              <a href="#imagine" className={button + " bg-black text-white"}>
                {t.create} ↓
              </a>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-6">
              <Link className={link} href="/works/recommend">
                {t.gallery} →
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="wallpapers" className={row + " scroll-mt-14 py-12 md:py-20"}>
        <p className={label}>01　/　WALLPAPERS</p>
        <h2 className={heading}>{t.pack}</h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-7 text-neutral-700">{t.checkout}</p>
        {products.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-7">
            {products.map(({ code, cover }, i) => (
              <Link
                key={code}
                href={`/works/episode/${code}/wallpaper`}
                prefetch={false}
                className={`group ${i === 2 ? "hidden sm:block" : ""}`}
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
                  <Image
                    src={cover}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 350px, 45vw"
                    className="object-contain motion-safe:transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-sm font-semibold">
                  <span>EPISODE {code}</span>
                  <span className="rounded-full bg-[#ffcc38] px-3 py-1 text-black">$1 →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
        <Link href="/works/episode?wallpaperOnly=1" className={link + " mt-5"}>
          {t.browse} →
        </Link>
      </section>
      <section id="imagine" className="scroll-mt-14 bg-[#141318] text-white">
        <div className={row + " grid items-center gap-8 py-12 md:py-20 lg:grid-cols-2"}>
          <div>
            <p className={label + " text-[#c5afff]"}>02　/　IMAGINE</p>
            <h2 className={heading}>{t.design}</h2>
            <p className="mt-4 text-[15px] leading-7 text-neutral-300">{t.example}</p>
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {video && !failed ? (
              <figure>
                <figcaption className="mb-3 font-semibold">{t.video}</figcaption>
                <video
                  className="max-h-[65vh] w-full rounded-xl bg-black"
                  key={video.src}
                  src={video.src}
                  poster={video.poster}
                  aria-label={t.video}
                  playsInline
                  controls
                  preload="metadata"
                  onError={() => setFailed(true)}
                />
              </figure>
            ) : (
              <Image
                src="/about-us_001.png"
                alt="IMAGINE — EPISODE 200"
                width={900}
                height={670}
                sizes="(min-width: 1024px) 520px, 95vw"
                className="h-auto w-full rounded-xl border border-white/15"
              />
            )}
          </div>
          <div>
            <ol className="space-y-3 text-sm leading-6">
              {t.steps.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="font-mono text-[#c5afff]">0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/imagine" className={button + " bg-white text-black"}>
                {t.start} →
              </Link>
              <Link href="/imagine/phone" className={link}>
                {t.phone} →
              </Link>
            </div>
          </div>
          <div className="border-t border-white/20 pt-7 lg:col-span-2">
            <h3 className="text-xl font-bold">WHATIF Premium</h3>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-neutral-300">{t.premium}</p>
            <Link href="/plans" className={link}>
              {t.plans} →
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
