import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { allowPrompt, createNonce } from "./google-one-tap";

it("limits optional sign-in to public discovery pages", () => {
  const origin = "https://whatif-ep.xyz";
  for (const path of ["/works/recommend", "/works/episode/0474", "/imagine", "/about"]) {
    expect(allowPrompt(origin, path)).toBe(true);
    expect(allowPrompt("http://localhost:3710", path)).toBe(false);
  }
  for (const path of [
    "/shop",
    "/works/episode/0474/wallpaper",
    "/edit",
    "/auth/login",
    "/success",
    "/account",
    "/plans",
  ]) {
    expect(allowPrompt(origin, path)).toBe(false);
  }
});
it("sends a fresh SHA-256 nonce to Google for each prompt", async () => {
  const a = await createNonce();
  expect(a.raw).not.toBe((await createNonce()).raw);
  expect(a.hashed).toBe(createHash("sha256").update(a.raw).digest("hex"));
});
