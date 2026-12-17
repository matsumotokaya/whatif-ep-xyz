import type { Metadata } from "next";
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
      video={process.env.IMAGINE_GUIDE_VIDEO_URL}
      captions={process.env.IMAGINE_GUIDE_CAPTIONS_URL}
    />
  );
}
