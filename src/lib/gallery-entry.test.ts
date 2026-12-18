import { describe, expect, it } from "vitest";
import { galleryEntry, galleryEditorHref } from "./gallery-entry";
import { publicVisit } from "./interaction-events";
describe("artwork handoff", () => {
  it("keeps the exact variant for both return destinations", () => {
    const url = new URL(
      galleryEditorHref("/edit?template=test", "episode:0474:2:pack"),
      "https://whatif-ep.xyz",
    );
    expect(url.searchParams.get("template")).toBe("test");
    const entry = galleryEntry(url.searchParams.get("fromWork"));
    expect(entry?.workHref).toBe("/works/episode/0474?variant=2");
    expect(entry?.packHref).toBe("/works/episode/0474/wallpaper?variant=2");
    expect(galleryEntry("episode:0474:1")?.packHref).toBeNull();
  });
  it("does not forward to untrusted destinations", () => {
    for (const raw of [
      "//evil.example",
      "episode:..:1",
      "episode:0042:0",
      "series:0123:1?next=foo",
    ])
      expect(galleryEntry(raw)).toBeNull();
  });
});
it("excludes internal, preview and automated visits", () => {
  expect(publicVisit("whatif-ep.xyz", false, false)).toBe(true);
  expect(publicVisit("whatif-ep.xyz", true, false)).toBe(false);
  expect(publicVisit("whatif-ep.xyz", false, true)).toBe(false);
  expect(publicVisit("localhost", false, false)).toBe(false);
  expect(publicVisit("preview.vercel.app", false, false)).toBe(false);
});
