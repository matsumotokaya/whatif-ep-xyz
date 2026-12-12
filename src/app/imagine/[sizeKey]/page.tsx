import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ImagineTemplatesClientOnly } from "@/components/editor/ImagineTemplatesClientOnly";
import { isSizeKeyShape } from "@/components/editor/utils/sizeCategories";

// Names for the preset sizes; other (custom) sizes fall back to their key.
const SIZE_NAMES: Record<string, { name: string; size: string }> = {
  phone: { name: "Phone Wallpaper", size: "1080×1920" },
  pc: { name: "PC Wallpaper", size: "1920×1080" },
  youtube: { name: "YouTube Thumbnail", size: "1280×720" },
  "x-post": { name: "X Post", size: "1600×900" },
  "ig-stories": { name: "Instagram Stories", size: "1080×1920" },
  "fb-post": { name: "Facebook Post", size: "1200×630" },
  tiktok: { name: "TikTok", size: "1080×1920" },
  ogp: { name: "OGP Image", size: "1200×630" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sizeKey: string }>;
}): Promise<Metadata> {
  const { sizeKey } = await params;
  const preset = SIZE_NAMES[sizeKey];
  if (!preset) {
    return {
      title: "IMAGINE Templates",
      description: "Illustration templates for the IMAGINE design tool, by size.",
      robots: { index: false },
    };
  }
  return {
    title: `${preset.name} Templates (${preset.size}) — IMAGINE Design Tool`,
    description: `Anime-style illustration templates for ${preset.name.toLowerCase()} (${preset.size}). Pick one, add your own text in IMAGINE, WHATIF's browser design tool, and export it.`,
    alternates: { canonical: `/imagine/${sizeKey}` },
  };
}

export default async function ImagineTemplatesBySizePage({
  params,
}: {
  params: Promise<{ sizeKey: string }>;
}) {
  const { sizeKey } = await params;
  if (!isSizeKeyShape(sizeKey)) notFound();

  return (
    <Suspense fallback={null}>
      <ImagineTemplatesClientOnly />
    </Suspense>
  );
}
