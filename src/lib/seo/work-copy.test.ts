import { describe, expect, it } from "vitest";
import type { WorkTag } from "@/lib/types";
import { buildWorkSeo, type WorkSeoInput } from "./work-copy";
import { workHeadline, workImageAlt } from "./tag-titles";
import { tagListCopy } from "./list-copy";

const tag = (tagType: string, slug: string, label = slug): WorkTag => ({ id: slug, slug, label, tagType });

const base: WorkSeoInput = {
  seriesSlug: "episode",
  seriesName: "Episode",
  displayCode: "0471",
  sequenceNumber: 471,
  title: "EPISODE 0471",
  tags: [tag("mood", "mysterious"), tag("scene", "neon-city"), tag("palette", "cold")],
  variantCount: 7,
  isVideo: false,
};

describe("workHeadline", () => {
  it("names mood and setting, and uses colour only to fill a gap", () => {
    expect(workHeadline(base.tags, "episode")).toBe("Mysterious Neon City Illustration");
    expect(workHeadline([tag("scene", "portrait-plain"), tag("palette", "muted")], "episode")).toBe(
      "Muted Portrait Illustration"
    );
    expect(workHeadline([tag("mood", "dreamy")], "episode")).toBe("Dreamy Anime-Style Illustration");
    expect(workHeadline([], "motion")).toBe("Original Anime-Style Motion Art");
  });

  it("ignores tags it has no words for", () => {
    expect(workHeadline([tag("mood", "unknown-mood")], "episode")).toBe("Original Anime-Style Illustration");
  });
});

describe("buildWorkSeo", () => {
  it("builds a title, a snippet-length description and text in both languages", () => {
    const seo = buildWorkSeo(base);
    expect(seo.pageTitle).toBe("Mysterious Neon City Illustration — Episode 0471");
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(seo.description).toContain("Episode 0471");
    expect(seo.bodyEn.join(" ")).toContain("7 variants");
    expect(seo.bodyJa.join("")).toContain("Episode 0471");
    expect(seo.bodyJa.join("")).toContain("ネオンの街");
    expect(seo.alt).toBe("Mysterious Neon City Illustration — WHATIF Episode 0471");
  });

  it("is stable for one work and differs between works with the same tags", () => {
    expect(buildWorkSeo(base)).toEqual(buildWorkSeo(base));
    const other = buildWorkSeo({ ...base, displayCode: "0472", sequenceNumber: 472 });
    expect(other.bodyEn.join(" ")).not.toBe(buildWorkSeo(base).bodyEn.join(" ").replace(/0471/g, "0472"));
  });

  it("keeps a real title and drops placeholder ones", () => {
    expect(buildWorkSeo({ ...base, title: "Digital Dream" }).pageTitle).toMatch(/^Digital Dream: /);
    expect(buildWorkSeo({ ...base, title: "Eisode 0447" }).pageTitle).not.toContain("Eisode");
    expect(buildWorkSeo({ ...base, title: "448" }).pageTitle).not.toContain("448");
  });

  it("only mentions what the work offers", () => {
    const plain = buildWorkSeo({ ...base, variantCount: 1 }).bodyEn.join(" ");
    expect(plain).not.toContain("variants");
    expect(plain).not.toContain("wallpaper pack");
    expect(buildWorkSeo({ ...base, hasWallpaper: true }).bodyEn.join(" ")).toContain("wallpaper pack");
    const motion = buildWorkSeo({ ...base, seriesSlug: "motion", seriesName: "Motion", isVideo: true, tags: [] });
    expect(motion.description).toContain("Watch");
    expect(motion.description).not.toContain("IMAGINE");
  });

  it("still describes a work that has no tags", () => {
    const seo = buildWorkSeo({ ...base, tags: [] });
    expect(seo.bodyEn[0]).toContain("anime-style illustration");
    expect(seo.bodyJa[0]).toContain("オリジナルのアニメ調イラスト");
  });
});

describe("alt text and tag pages", () => {
  it("numbers variants after the first", () => {
    const work = { tags: base.tags, seriesSlug: "episode", displayCode: "0471" };
    expect(workImageAlt(work, { variant: 1 })).not.toContain("variant");
    expect(workImageAlt(work, { variant: 3 })).toContain("variant 3");
  });

  it("writes a landing page for a tag in both languages", () => {
    const copy = tagListCopy("episode", "Episode", { slug: "neon-city", label: "Neon City", count: 44 });
    expect(copy.title).toContain("Neon City");
    expect(copy.description).toContain("44");
    expect(copy.bodyJa[0]).toContain("ネオンシティ");
  });
});
