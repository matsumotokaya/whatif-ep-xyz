// Site-wide names, URLs and default copy for metadata and structured data.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://whatif-ep.xyz";

export const SITE_NAME = "WHATIF";
export const SITE_ALTERNATE_NAMES = ["WHATIF EP", "WHATIF Gallery", "whatif.ep"];

export const SITE_TITLE = "WHATIF — AI Art Gallery of Anime-Style Illustrations & Wallpapers";

export const SITE_DESCRIPTION =
  "WHATIF is an AI-driven art project: hundreds of original anime-style illustrations, with phone and desktop wallpapers and the IMAGINE design tool.";

export const SITE_DESCRIPTION_JA =
  "WHATIF は AI を用いたアートプロジェクトです。番号付きのエピソードとして発表してきた数百点のオリジナル・アニメ調イラストを、スマートフォン・PC 用の壁紙や、作品を自分仕様に編集できるブラウザデザインツール IMAGINE とともに公開しています。";

// 1200×630: five Episode artworks under the WHATIF wordmark.
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/whatif-og.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
  "WHATIF — AI-driven art project of anime-style illustrations, wallpapers and music videos";

// For pages that set their own Open Graph data: Next replaces the layout's
// openGraph object as a whole, so the image has to be repeated.
export const defaultOgImages = [
  { url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: DEFAULT_OG_IMAGE_ALT },
];

export const SOCIAL_PROFILES = [
  "https://www.instagram.com/whatif.ep/",
  "https://www.youtube.com/@WHATIF-u3t",
  "https://www.threads.com/@whatif.ep",
  "https://whatif.stores.jp/",
];

export const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

export const organizationJsonLd = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  image: DEFAULT_OG_IMAGE,
  description: SITE_DESCRIPTION,
  sameAs: SOCIAL_PROFILES,
};

export const websiteJsonLd = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: ["en", "ja"],
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

// One <script type="application/ld+json"> payload holding several nodes.
export function jsonLdGraph(...nodes: object[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
