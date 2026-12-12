import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private, signed-in or tool pages: nothing here is meant for search,
      // and the editor links on every work page would otherwise eat crawl
      // budget.
      disallow: [
        "/api",
        "/auth",
        "/account",
        "/mypage",
        "/mydesign",
        "/edit",
        "/admin",
        "/episodes/new",
        "/episodes/*/edit",
        "/success",
        "/lab",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
