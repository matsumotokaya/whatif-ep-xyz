import type { MetadataRoute } from "next";
import { getGallerySeries, getWorkFilterMetaBySeries, getWorksBySeries } from "@/lib/works";
import { getVariantDisplayImageCandidates } from "@/lib/work-images";
import { SITE_URL } from "@/lib/seo/site";

// Keep in step with MIN_INDEXABLE_TAG_WORKS in works/[series]/page.tsx: only
// tag landing pages that are indexable belong in the sitemap.
const MIN_INDEXABLE_TAG_WORKS = 3;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/works/recommend`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...["terms", "privacy", "security", "specified-commercial-transactions-act"].map(
      slug => ({ url: `${SITE_URL}/legal/${slug}`, priority: 0.3 })
    ),
    { url: `${SITE_URL}/imagine`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/imagine/about-mcp`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/plans`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/the-club`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  // All public series (cached) — used for the listing URLs, the tag landing
  // pages and as the source of published works per series.
  const series = (await getGallerySeries()).filter((item) => item.slug !== "recommend");

  const seriesEntries: MetadataRoute.Sitemap = series.map((item) => ({
    url: `${SITE_URL}/works/${item.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const [worksPerSeries, filterMetaPerSeries] = await Promise.all([
    Promise.all(series.map((item) => getWorksBySeries(item.slug, "newest"))),
    Promise.all(series.map((item) => getWorkFilterMetaBySeries(item.slug))),
  ]);

  const tagEntries: MetadataRoute.Sitemap = series.flatMap((item, index) =>
    filterMetaPerSeries[index].tagFilters
      .filter((tag) => tag.count >= MIN_INDEXABLE_TAG_WORKS)
      .map((tag) => ({
        url: `${SITE_URL}/works/${item.slug}?tag=${encodeURIComponent(tag.id)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }))
  );

  // Each work lists the images a visitor can see on its page, so they are
  // eligible for image search.
  const workEntries: MetadataRoute.Sitemap = worksPerSeries.flat().map((work) => {
    const images = work.variants
      .filter((variant) => variant.status !== "hidden" && variant.originalStorageKey)
      .map((variant) => getVariantDisplayImageCandidates(variant)[0])
      // Our own hosts only: an MV's thumbnail belongs to YouTube.
      .filter((url): url is string => Boolean(url) && !url.startsWith("https://i.ytimg.com/"));
    return {
      url: `${SITE_URL}/works/${work.seriesSlug}/${work.displayCode}`,
      lastModified: work.updatedAt ? new Date(work.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.7,
      ...(images.length > 0 ? { images: [...new Set(images)] } : {}),
    };
  });

  return [...staticEntries, ...seriesEntries, ...tagEntries, ...workEntries];
}
