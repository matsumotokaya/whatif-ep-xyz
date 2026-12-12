// Title, description and body text for a work page, in English and Japanese,
// composed from the work's tags. Deterministic: the same work always gets the
// same text, and works with different tags (or numbers) get different text.

import type { WorkTag } from "@/lib/types";
import {
  COLLECTION_COPY,
  MOOD_COPY,
  PALETTE_COPY,
  SCENE_COPY,
  SPECIAL_COPY,
} from "./tag-copy";
import { groupWorkTags, seriesLabel, tagTitle, workHeadline, workImageAlt } from "./tag-titles";

export interface WorkSeoInput {
  seriesSlug: string;
  seriesName: string;
  displayCode: string;
  sequenceNumber: number;
  title: string;
  tags: readonly WorkTag[];
  /** Variants a visitor can actually open. */
  variantCount: number;
  isVideo: boolean;
  hasWallpaper?: boolean;
  hasImagine?: boolean;
}

export interface WorkSeo {
  /** "Mysterious Neon City Illustration" */
  headline: string;
  /** For <title>; the site name is appended by the root layout. */
  pageTitle: string;
  description: string;
  alt: string;
  bodyEn: string[];
  bodyJa: string[];
  keywords: string[];
}

// "EPISODE 0471", "Eisode 0447" and bare numbers are labels, not titles.
function customTitle(title: string): string | null {
  const trimmed = title.trim();
  if (!trimmed || /^\d+$/.test(trimmed)) return null;
  if (/^(e?p?isode|eisode|episode|experiment|motion)\s*#?\d+$/i.test(trimmed)) return null;
  return trimmed;
}

function seedOf(input: WorkSeoInput): number {
  let hash = input.sequenceNumber * 31;
  for (const char of input.seriesSlug) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash;
}

function pick<T>(items: readonly T[], seed: number, salt: number): T {
  return items[(seed + salt * 7) % items.length];
}

const withArticle = (phrase: string) => `${/^[aeiou]/i.test(phrase) ? "an" : "a"} ${phrase}`;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function buildWorkSeo(input: WorkSeoInput): WorkSeo {
  const { mood, scene, palette, special, general } = groupWorkTags(input.tags);
  const seed = seedOf(input);
  const series = seriesLabel(input.seriesSlug, input.seriesName);
  const ref = `${series} ${input.displayCode}`;
  const isMotion = input.isVideo || input.seriesSlug === "motion";
  const headline = workHeadline(input.tags, input.seriesSlug, input.isVideo);
  const named = customTitle(input.title);

  const moodCopy = mood ? MOOD_COPY[mood.slug] : null;
  const sceneCopy = scene ? SCENE_COPY[scene.slug] : null;
  const paletteCopy = palette ? PALETTE_COPY[palette.slug] : null;

  // ── English ────────────────────────────────────────────────────────────
  const kindEn = isMotion ? "short motion piece" : "anime-style illustration";
  const subjectEn = withArticle(`${moodCopy ? `${moodCopy.en.phrase} ` : ""}${kindEn}`);
  const clausesEn = [
    sceneCopy?.en.phrase,
    paletteCopy ? `rendered ${paletteCopy.en.phrase}` : null,
  ]
    .filter(Boolean)
    .join(" and ");
  const tail = clausesEn ? `, ${clausesEn}` : "";

  const openingEn = pick(
    [
      `${ref} is ${subjectEn} from WHATIF${tail}.`,
      `${capitalize(subjectEn)}${tail}: this is ${ref} of WHATIF, an AI-driven art project.`,
      `In ${ref}, WHATIF presents ${subjectEn}${tail}.`,
      `${ref} of the WHATIF ${series} series is ${subjectEn}${tail}.`,
    ],
    seed,
    0
  );

  const variantsEn =
    input.variantCount > 1
      ? pick(
          [
            `The work comes in ${input.variantCount} variants, and you can flip through all of them on this page.`,
            `There are ${input.variantCount} variants of this piece to browse here.`,
          ],
          seed,
          5
        )
      : null;
  const wallpaperEn = input.hasWallpaper
    ? "A wallpaper pack for phone and desktop is available for it."
    : null;
  const imagineEn = input.hasImagine
    ? "You can also open it in IMAGINE, WHATIF's browser design tool, and turn it into your own wallpaper, header or icon."
    : null;

  const bodyEn = [
    [openingEn, moodCopy && pick(moodCopy.en.lines, seed, 1), sceneCopy && pick(sceneCopy.en.lines, seed, 2)],
    [
      paletteCopy && pick(paletteCopy.en.lines, seed, 3),
      ...special.map((tag) => SPECIAL_COPY[tag.slug]?.en),
      ...general.map((tag) => COLLECTION_COPY[tag.slug]?.en),
    ],
    [variantsEn, wallpaperEn, imagineEn],
  ]
    .map((sentences) => sentences.filter(Boolean).join(" "))
    .filter((paragraph) => paragraph.length > 0);

  // ── Japanese ───────────────────────────────────────────────────────────
  const kindJa = isMotion ? "ショートモーション作品" : "アニメ調イラスト";
  const subjectJa = [
    paletteCopy ? `${paletteCopy.ja.phrase}、` : "",
    sceneCopy?.ja.phrase ?? "",
    moodCopy?.ja.phrase ?? (sceneCopy || paletteCopy ? "" : "オリジナルの"),
    kindJa,
  ].join("");

  const openingJa = pick(
    [
      `WHATIF の ${ref} は、${subjectJa}です。`,
      `${subjectJa}。AI を用いたアートプロジェクト WHATIF の ${ref} です。`,
      `${ref} は、アートプロジェクト WHATIF の作品。${subjectJa}です。`,
    ],
    seed,
    0
  );

  const variantsJa =
    input.variantCount > 1
      ? `この作品には ${input.variantCount} 種類のバリエーションがあり、このページですべて見られます。`
      : null;
  const wallpaperJa = input.hasWallpaper
    ? "スマートフォン・PC 用の壁紙パックも用意しています。"
    : null;
  const imagineJa = input.hasImagine
    ? "ブラウザで使えるデザインツール IMAGINE で開けば、自分だけの壁紙やヘッダー、アイコンに仕立てられます。"
    : null;

  const bodyJa = [
    [openingJa, moodCopy && pick(moodCopy.ja.lines, seed, 1), sceneCopy && pick(sceneCopy.ja.lines, seed, 2)],
    [
      paletteCopy && pick(paletteCopy.ja.lines, seed, 3),
      ...special.map((tag) => SPECIAL_COPY[tag.slug]?.ja),
      ...general.map((tag) => COLLECTION_COPY[tag.slug]?.ja),
    ],
    [variantsJa, wallpaperJa, imagineJa],
  ]
    .map((sentences) => sentences.filter(Boolean).join(""))
    .filter((paragraph) => paragraph.length > 0);

  // ── Metadata ───────────────────────────────────────────────────────────
  const pageTitle = named ? `${named}: ${headline} — ${ref}` : `${headline} — ${ref}`;
  const lead = `${ref} from WHATIF: ${subjectEn}${tail}.`;
  const ctas = isMotion
    ? ["Watch the full clip in the WHATIF gallery of AI-driven art.", "Watch it on WHATIF."]
    : input.seriesSlug === "episode"
      ? [
          input.variantCount > 1
            ? `See all ${input.variantCount} variants, find wallpapers and remix it in IMAGINE.`
            : "View it in full, find wallpapers and remix it in IMAGINE.",
          "View it in full on WHATIF.",
        ]
      : ["View it in full in the WHATIF gallery of AI-driven art.", "View it on WHATIF."];
  // The longest call to action that still fits a search snippet.
  const cta = ctas.find((candidate) => lead.length + 1 + candidate.length <= 160) ?? "";
  const description = clip(`${lead} ${cta}`.trim(), 160);

  return {
    headline,
    pageTitle,
    description,
    alt: workImageAlt(input, { isVideo: input.isVideo }),
    bodyEn,
    bodyJa,
    keywords: [
      "WHATIF",
      ref,
      ...[mood, scene, palette].filter((tag): tag is WorkTag => tag !== null).map(tagTitle),
      ...special.map((tag) => tag.label),
      isMotion ? "motion art" : "anime illustration",
      "AI art",
      "wallpaper",
    ],
  };
}
