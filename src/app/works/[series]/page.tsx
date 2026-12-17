import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getWorksBySeries,
  getGalleryNavSeries,
  getSeriesDisplayName,
  getWorkCardsPageBySeries,
  getWorkFilterMetaBySeries,
} from "@/lib/works";
import { WorksPageClient } from "./WorksPageClient";
import { MusicVideoGallery } from "./MusicVideoGallery";
import {
  MUSIC_VIDEOS,
  MUSIC_VIDEO_CHANNEL_URL,
  MUSIC_VIDEO_SLUG,
  episodePath,
  isoDuration,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from "@/lib/music-videos";
import { SeoText } from "@/components/SeoText";
import { seriesListCopy, tagListCopy } from "@/lib/seo/list-copy";
import { workImageAlt } from "@/lib/seo/tag-titles";
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  defaultOgImages,
  jsonLdGraph,
} from "@/lib/seo/site";

interface WorksSeriesPageProps {
  params: Promise<{ series: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

// A tag landing page (?tag=) is worth indexing on its own once it has a few
// works; thinner ones point back to the series.
const MIN_INDEXABLE_TAG_WORKS = 3;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function resolveListSeo(series: string, tagParam: string | undefined) {
  const name = await getSeriesDisplayName(series);
  const seriesPath = `/works/${series}`;
  if (tagParam && series !== MUSIC_VIDEO_SLUG) {
    const meta = await getWorkFilterMetaBySeries(series);
    const tag = meta.tagFilters.find((item) => item.id === tagParam);
    if (tag && tag.count >= MIN_INDEXABLE_TAG_WORKS) {
      return {
        name,
        copy: tagListCopy(series, name, { slug: tag.id, label: tag.label, count: tag.count }),
        canonical: `${seriesPath}?tag=${encodeURIComponent(tag.id)}`,
        tagLabel: tag.label as string | null,
      };
    }
  }
  return { name, copy: seriesListCopy(series, name), canonical: seriesPath, tagLabel: null };
}

export async function generateMetadata({
  params,
  searchParams,
}: WorksSeriesPageProps): Promise<Metadata> {
  const [{ series }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({} as Record<string, string | string[] | undefined>),
  ]);
  const { copy, canonical } = await resolveListSeo(series, firstParam(resolvedSearchParams.tag));
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: copy.title,
      description: copy.description,
      url: canonical,
      images: defaultOgImages,
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function WorksSeriesPage({
  params,
  searchParams,
}: WorksSeriesPageProps) {
  const emptySearchParams: Record<string, string | string[] | undefined> = {};
  const [{ series }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams ?? Promise.resolve(emptySearchParams),
  ]);
  const wallpaperOnly = series === "episode" && firstParam(resolvedSearchParams.wallpaperOnly) === "1";
  const initialSelectedTagId = firstParam(resolvedSearchParams.tag);

  if (series === MUSIC_VIDEO_SLUG) return <MusicVideoPage />;

  // Catalog data (cached via unstable_cache) — fast, forms the static shell.
  const [seriesOptions, initialPage, filterMeta] = await Promise.all([
    getGalleryNavSeries(),
    getWorkCardsPageBySeries(series, { tagSlug: initialSelectedTagId ?? null, wallpaperOnly }),
    getWorkFilterMetaBySeries(series),
  ]);

  const selectedSeries = seriesOptions.find((item) => item.slug === series);
  if (!selectedSeries) notFound();

  const { copy, canonical, tagLabel } = await resolveListSeo(series, initialSelectedTagId);
  const jsonLd = jsonLdGraph(
    {
      "@type": "CollectionPage",
      "@id": `${absoluteUrl(canonical)}#collection`,
      name: copy.title,
      description: copy.description,
      url: absoluteUrl(canonical),
      inLanguage: ["en", "ja"],
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: initialPage.total,
        itemListElement: initialPage.items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/works/${item.seriesSlug}/${item.displayCode}`),
          name: workImageAlt(item),
        })),
      },
    },
    breadcrumbJsonLd([
      { name: "Works", path: "/works/recommend" },
      ...(series === "recommend" ? [] : [{ name: selectedSeries.name, path: `/works/${series}` }]),
      ...(tagLabel ? [{ name: tagLabel, path: canonical }] : []),
    ])
  );

  return (
    <div className="w-full px-3 pb-6 sm:px-5 sm:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <WorksPageClient
        key={wallpaperOnly ? "wallpapers" : "all"}
        initialWallpaperOnly={wallpaperOnly}
        series={seriesOptions}
        selectedSeriesSlug={series}
        seriesName={selectedSeries.name}
        initialPage={initialPage}
        filterMeta={filterMeta}
        initialSelectedTagId={initialSelectedTagId ?? null}
      />
      <SeoText
        headingEn={copy.headingEn}
        headingJa={copy.headingJa}
        bodyEn={copy.bodyEn}
        bodyJa={copy.bodyJa}
        className="mx-auto mt-16 max-w-3xl border-t border-border pt-6"
      />
    </div>
  );
}

async function MusicVideoPage() {
  const [seriesOptions, mvWorks] = await Promise.all([
    getGalleryNavSeries(),
    getWorksBySeries(MUSIC_VIDEO_SLUG, "newest"),
  ]);
  // The work behind each video, for saving and for its page.
  const workByYoutubeId = Object.fromEntries(
    mvWorks.flatMap((work) => {
      const youtubeId = work.primaryVariant?.youtubeVideoId;
      return youtubeId ? [[youtubeId, { id: work.id, displayCode: work.displayCode }]] : [];
    })
  );
  const { copy, canonical } = await resolveListSeo(MUSIC_VIDEO_SLUG, undefined);
  const jsonLd = jsonLdGraph(
    {
      "@type": "CollectionPage",
      "@id": `${absoluteUrl(canonical)}#collection`,
      name: copy.title,
      description: copy.description,
      url: absoluteUrl(canonical),
      inLanguage: ["en", "ja"],
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: MUSIC_VIDEOS.length,
        itemListElement: MUSIC_VIDEOS.map((video, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "VideoObject",
            name: `${video.titleJa} (${video.titleEn}) — WHATIF`,
            description: `${video.summaryEn} ${video.summaryJa}`,
            thumbnailUrl: youtubeThumbnailUrl(video),
            uploadDate: video.publishedAt,
            duration: isoDuration(video.durationSeconds),
            embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
            url: youtubeWatchUrl(video),
            inLanguage: "ja",
            genre: "Music video",
            publisher: { "@id": `${SITE_URL}/#organization` },
            isBasedOn: absoluteUrl(episodePath(video)),
          },
        })),
      },
      sameAs: MUSIC_VIDEO_CHANNEL_URL,
    },
    breadcrumbJsonLd([
      { name: "Works", path: "/works/recommend" },
      { name: "MV", path: canonical },
    ])
  );

  return (
    <div className="w-full px-3 pb-6 sm:px-5 sm:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <MusicVideoGallery series={seriesOptions} works={workByYoutubeId} />
      <SeoText
        headingEn={copy.headingEn}
        headingJa={copy.headingJa}
        bodyEn={copy.bodyEn}
        bodyJa={copy.bodyJa}
        className="mx-auto mt-16 max-w-3xl border-t border-border pt-6"
      />
    </div>
  );
}
