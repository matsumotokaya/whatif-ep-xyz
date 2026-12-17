import type { Metadata } from "next";
import { resolveAssetUrl } from "@/lib/asset-url";
import { AboutGuide } from "./AboutGuide";
import { getWorkCardsPageBySeries } from "@/lib/works";
import { getPublishedWallpaperPack, wallpaperCoverProxyUrl } from "@/lib/wallpaper";
import { defaultOgImages } from "@/lib/seo/site";

const description =
  "WHATIF is an AI-driven art project publishing original anime-style illustrations as numbered episodes, with wallpapers and the IMAGINE design tool.";

export const metadata: Metadata = {
  title: "About WHATIF — An AI-Driven Art Project",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About WHATIF — An AI-Driven Art Project",
    description,
    type: "website",
    url: "/about",
    images: defaultOgImages,
  },
};

// IMAGINE guide video (about 1 minute, captions burned in, no narration).
// English is the main version; Japanese visitors get the JP version. To
// replace one, upload under a new file name (the files are cached as
// immutable) and change the key here. See docs/IMAGINE_ABOUT_VIDEO.md.
const guideVideo = (name: string) => ({
  src: resolveAssetUrl("r2-assets", `guides/imagine/${name}.mp4`),
  poster: resolveAssetUrl("r2-assets", `guides/imagine/${name}.jpg`),
});
const IMAGINE_GUIDE_VIDEOS = {
  en: guideVideo("imagine-guide-en-v2"),
  ja: guideVideo("imagine-guide-ja-v2"),
};

export default async function AboutPage() {
  const page = await getWorkCardsPageBySeries("episode", { wallpaperOnly: true, limit: 3 });
  const products = await Promise.all(
    page.items.map(async ({ displayCode }) => {
      const pack = await getPublishedWallpaperPack("episode", displayCode, 1);
      if (!pack?.cover || !pack.wallpapers.length) return null;
      return { code: displayCode, cover: wallpaperCoverProxyUrl("episode", displayCode, 1) };
    }),
  );
  return (
    <AboutGuide
      products={products.filter((item) => item !== null)}
      videos={IMAGINE_GUIDE_VIDEOS}
    />
  );
}
