import type { Metadata } from "next";
import { HomeHeroWithBanner } from "@/components/HomeHeroWithBanner";
import { SeoText } from "@/components/SeoText";
import { defaultOgImages } from "@/lib/seo/site";

const description =
  "WHATIF is an AI-driven art project publishing original anime-style illustrations as numbered episodes, with wallpapers and the IMAGINE design tool.";

const ABOUT_EN = [
  "WHATIF is an AI-driven art project. Since its first episode it has published original anime-style illustrations one at a time, each with its own number, and the archive now runs to several hundred works: portraits, rooftops, neon streets, quiet rooms, and now and then a machine or a creature.",
  "New work appears first on Instagram (@whatif.ep) and is collected here in full. The Episode series is the main line. Experiment holds remixes and side projects, and Motion gathers the short animated clips. Every piece is tagged by mood, setting and colour, so the gallery can be browsed by feeling as well as by number.",
  "Around the gallery there are wallpaper packs for phones and desktops, an online store, and IMAGINE: a design tool that runs in the browser and lets anyone finish an illustration their own way, as a wallpaper, a social header, an icon or a thumbnail. Premium membership adds unlimited wallpaper downloads and opens The Club, the members-only download library.",
];

const ABOUT_JA = [
  "WHATIF は、AI を用いたアートプロジェクトです。最初のエピソード以来、オリジナルのアニメ調イラストを一作ずつ、番号を振りながら発表してきました。ポートレート、屋上、ネオンの街角、静かな部屋、ときには機械やクリーチャーまで、アーカイブは数百点にのぼります。",
  "新作はまず Instagram（@whatif.ep）で発表し、このサイトにすべてをまとめています。本編にあたる Episode、リミックスやサイドプロジェクトを収めた Experiment、ショートアニメーションを集めた Motion の 3 シリーズがあり、どの作品にも雰囲気・舞台・色づかいのタグが付いているので、番号だけでなく気分からも作品を探せます。",
  "ギャラリーのほかに、スマートフォン・PC 用の壁紙パック、オンラインストア、そしてブラウザで動くデザインツール IMAGINE を用意しています。IMAGINE では、イラストを壁紙や SNS ヘッダー、アイコン、サムネイルとして自分の手で仕上げられます。プレミアム会員になると、壁紙が無制限にダウンロードでき、会員限定のダウンロードライブラリ The Club も利用できます。",
];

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

export default function AboutPage() {
  return (
    <>
      <h1 className="sr-only">About WHATIF</h1>
      <HomeHeroWithBanner />
      <SeoText
        headingEn="What is WHATIF?"
        headingJa="WHATIF とは"
        bodyEn={ABOUT_EN}
        bodyJa={ABOUT_JA}
        className="mx-auto max-w-3xl px-6 py-14 sm:text-sm"
      />
    </>
  );
}
