// Short English names for work tags, used in headlines, titles and image alt
// text. Kept apart from the long-form copy so client components (gallery
// cards) can build alt text without shipping every sentence.

import type { WorkTag } from "@/lib/types";

const MOOD_TITLES: Record<string, string> = {
  mysterious: "Mysterious",
  melancholic: "Melancholic",
  playful: "Playful",
  dreamy: "Dreamy",
  energetic: "Energetic",
  serene: "Serene",
  dramatic: "Dramatic",
  lonely: "Lonely",
  eerie: "Eerie",
  tense: "Tense",
  romantic: "Romantic",
  nostalgic: "Nostalgic",
};

const SCENE_TITLES: Record<string, string> = {
  indoor: "Interior",
  rooftop: "Rooftop",
  "portrait-plain": "Portrait",
  machines: "Mecha",
  street: "Street",
  "neon-city": "Neon City",
  sky: "Open Sky",
  "abstract-bg": "Abstract",
  cityscape: "Cityscape",
  "interior-detail": "Interior Detail",
  ruins: "Ruins",
  rain: "Rainy Day",
  flowers: "Floral",
  nature: "Nature",
  seaside: "Seaside",
  night: "Night",
  underwater: "Underwater",
  "fantasy-realm": "Fantasy",
  garden: "Garden",
  school: "School",
};

const PALETTE_TITLES: Record<string, string> = {
  cold: "Cool-Toned",
  warm: "Warm-Toned",
  neon: "Neon",
  muted: "Muted",
  vivid: "Vivid",
  monochrome: "Monochrome",
  pastel: "Pastel",
  "high-contrast": "High-Contrast",
};

export interface WorkTagGroups {
  mood: WorkTag | null;
  scene: WorkTag | null;
  palette: WorkTag | null;
  special: WorkTag[];
  general: WorkTag[];
}

// The first tag of each kind the copy knows how to talk about.
export function groupWorkTags(tags: readonly WorkTag[]): WorkTagGroups {
  const first = (type: string, known: Record<string, string>) =>
    tags.find((tag) => tag.tagType === type && tag.slug in known) ?? null;
  return {
    mood: first("mood", MOOD_TITLES),
    scene: first("scene", SCENE_TITLES),
    palette: first("palette", PALETTE_TITLES),
    special: tags.filter((tag) => tag.tagType === "special"),
    general: tags.filter((tag) => tag.tagType === "general"),
  };
}

export function tagTitle(tag: Pick<WorkTag, "slug" | "tagType" | "label">): string {
  const table =
    tag.tagType === "mood" ? MOOD_TITLES : tag.tagType === "scene" ? SCENE_TITLES : tag.tagType === "palette" ? PALETTE_TITLES : null;
  return table?.[tag.slug] ?? tag.label;
}

function kindLabel(seriesSlug: string, isVideo: boolean): string {
  if (isVideo || seriesSlug === "motion") return "Motion Art";
  return "Illustration";
}

// "Mysterious Neon City Illustration": what the work is, in a few words.
// Falls back to the palette, then to a generic phrase, when tags are missing.
export function workHeadline(
  tags: readonly WorkTag[],
  seriesSlug: string,
  isVideo = false
): string {
  const { mood, scene, palette } = groupWorkTags(tags);
  const kind = kindLabel(seriesSlug, isVideo);
  // Mood, then colour (only when one of the other two is missing), then setting.
  const parts = [
    mood && MOOD_TITLES[mood.slug],
    palette && !(mood && scene) ? PALETTE_TITLES[palette.slug] : null,
    scene && SCENE_TITLES[scene.slug],
  ].filter(Boolean);
  if (parts.length === 0) return `Original Anime-Style ${kind}`;
  if (!scene) return `${parts.join(" ")} Anime-Style ${kind}`;
  return `${parts.join(" ")} ${kind}`;
}

const SERIES_LABELS: Record<string, string> = {
  episode: "Episode",
  experiment: "Experiment",
  motion: "Motion",
};

export function seriesLabel(seriesSlug: string, fallback?: string): string {
  return SERIES_LABELS[seriesSlug] ?? fallback ?? seriesSlug;
}

// Alt text for a work image: what it shows, then which work it is.
export function workImageAlt(
  work: { tags: readonly WorkTag[]; seriesSlug: string; displayCode: string },
  options: { variant?: number; isVideo?: boolean } = {}
): string {
  const headline = workHeadline(work.tags, work.seriesSlug, options.isVideo);
  const variant = options.variant && options.variant > 1 ? `, variant ${options.variant}` : "";
  return `${headline} — WHATIF ${seriesLabel(work.seriesSlug)} ${work.displayCode}${variant}`;
}
