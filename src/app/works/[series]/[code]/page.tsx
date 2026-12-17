import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EpisodeDetailImage } from "@/components/EpisodeDetailImage";
import { MotionDetailVideo } from "@/components/MotionDetailVideo";
import { WorkDetailCarousel, type WorkDetailSlide } from "@/components/WorkDetailCarousel";
import { WorkDetailActions } from "@/components/WorkDetailActions";
import { BackToListButton } from "@/components/BackToListButton";
import { SeoText } from "@/components/SeoText";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import {
  episodePath,
  formatDuration,
  isoDuration,
  musicVideoByYoutubeId,
  musicVideoForEpisode,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from "@/lib/music-videos";
import { buildMvSeo } from "@/lib/seo/mv-copy";
import { buildWorkSeo } from "@/lib/seo/work-copy";
import { seriesLabel, workImageAlt } from "@/lib/seo/tag-titles";
import { SITE_URL, absoluteUrl, breadcrumbJsonLd, defaultOgImages, jsonLdGraph } from "@/lib/seo/site";
import type { Work } from "@/lib/types";
import { OG_CARD_HEIGHT, OG_CARD_WIDTH, workOgCardPath } from "@/lib/og-card";
import { GallerySeriesSelect } from "@/components/GallerySeriesSelect";
import {
  getVariantDetailImageCandidates,
  getVariantDisplayImageCandidates,
} from "@/lib/work-images";
import {
  getPublishedWallpaperPack,
} from "@/lib/wallpaper";
import { SavedWorksProvider } from "@/context/SavedWorksContext";
import { SaveButton } from "@/components/SaveButton";
import { NearbyWallpapers } from "./NearbyWallpapers";
import { RelatedWorks } from "./RelatedWorks";
import { WorkShare } from "@/components/WorkShare";
import { FollowWhatif } from "@/components/FollowWhatif";
import {
  getAdjacentWorks,
  getGalleryNavSeries,
  getWorkBySeriesAndCode,
} from "@/lib/works";

interface WorkDetailPageProps {
  params: Promise<{ series: string; code: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function formatDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function resolveDownloadExtension(storageKey: string | null): "png" | "jpg" | "webp" {
  const lower = (storageKey ?? "").toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "jpg";
  if (lower.endsWith(".webp")) return "webp";
  return "png";
}

function resolveOfferUrl(targetUrl: string | null | undefined) {
  return targetUrl && targetUrl.trim().length > 0 ? targetUrl : null;
}

// An offer is "ready" only when its status is ready AND it has a usable URL.
function resolveReadyOfferUrl(
  status: string | null | undefined,
  targetUrl: string | null | undefined
) {
  return status === "ready" ? resolveOfferUrl(targetUrl) : null;
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { series, code } = await params;
  const work = await getWorkBySeriesAndCode(series, code);
  if (!work) return { title: "Not Found" };

  const canonical = `/works/${work.seriesSlug}/${work.displayCode}`;
  const mv = musicVideoByYoutubeId(work.primaryVariant?.youtubeVideoId);
  const seo = mv ? { ...buildWorkSeo(workSeoInput(work)), ...buildMvSeo(mv) } : buildWorkSeo(workSeoInput(work));
  // The curator's own note, when there is one, leads the description.
  const note = work.summary?.trim();
  const description = note ? `${note} — ${seo.description}`.slice(0, 200) : seo.description;

  // A 1200×630 card built from the display image (portrait art would be
  // cropped by social previews); the site default when there is no image.
  const hasImage = work.primaryVariant
    ? getVariantDisplayImageCandidates(work.primaryVariant).length > 0
    : false;
  const images = hasImage
    ? [{
        url: workOgCardPath(work.seriesSlug, work.displayCode, { version: work.updatedAt }),
        width: OG_CARD_WIDTH,
        height: OG_CARD_HEIGHT,
        alt: seo.alt,
      }]
    : defaultOgImages;

  return {
    title: seo.pageTitle,
    description,
    keywords: seo.keywords,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: seo.pageTitle,
      description,
      url: canonical,
      ...(work.publishedAt ? { publishedTime: work.publishedAt } : {}),
      ...(work.updatedAt ? { modifiedTime: work.updatedAt } : {}),
      tags: work.tags.map((tag) => tag.label),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: seo.pageTitle,
      description,
      ...(images ? { images } : {}),
    },
  };
}

// Variants a visitor can open, in carousel order semantics (hidden and
// still-preparing ones excluded).
function displayableVariants(work: Work) {
  return work.variants.filter(
    (variant) => variant.status !== "hidden" && variant.originalStorageKey
  );
}

function workSeoInput(work: Work) {
  return {
    seriesSlug: work.seriesSlug,
    seriesName: work.seriesName,
    displayCode: work.displayCode,
    sequenceNumber: work.sequenceNumber,
    title: work.title,
    tags: work.tags,
    variantCount: displayableVariants(work).length,
    isVideo: Boolean(work.primaryVariant?.videoUrl),
  };
}

export default async function WorkDetailPage({
  params,
  searchParams,
}: WorkDetailPageProps) {
  const emptySearchParams: Record<string, string | string[] | undefined> = {};
  const [{ series, code }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams ?? Promise.resolve(emptySearchParams),
  ]);

  const work = await getWorkBySeriesAndCode(series, code);
  if (!work) notFound();

  const variantParam = resolvedSearchParams.variant;
  const variantValue = Array.isArray(variantParam) ? variantParam[0] : variantParam;
  const variantNumber = Number.parseInt(variantValue ?? "", 10);
  const currentVariant =
    work.variants.find((variant) => variant.variantNumber === variantNumber) ??
    work.primaryVariant;

  if (!currentVariant || !currentVariant.originalStorageKey) notFound();

  // Catalog data (cached) — fast, forms the static shell.
  const [seriesOptions, adjacent, wallpaperPack] = await Promise.all([
    getGalleryNavSeries(),
    getAdjacentWorks(series, work.sequenceNumber),
    getPublishedWallpaperPack(
      work.seriesSlug,
      work.displayCode,
      currentVariant.variantNumber
    ),
  ]);

  const imageCandidates = getVariantDetailImageCandidates(currentVariant);
  const releasedOn = formatDate(work.releasedOn ?? work.createdAt);
  const updatedOn = formatDate(work.updatedAt);
  const publishedOn = formatDate(work.publishedAt);
  const downloadFilename = `whatif-${work.displayCode}-${currentVariant.variantNumber}.${resolveDownloadExtension(
    currentVariant.originalStorageKey
  )}`;
  const downloadUrl = `/api/works/${work.seriesSlug}/${work.displayCode}/download?variant=${currentVariant.variantNumber}&filename=${encodeURIComponent(downloadFilename)}`;
  const wallpaperHref = `/works/${work.seriesSlug}/${work.displayCode}/wallpaper${
    currentVariant.variantNumber > 1 ? `?variant=${currentVariant.variantNumber}` : ""
  }`;
  const userStateUrl = `/api/works/${work.seriesSlug}/${work.displayCode}/user-state${
    wallpaperPack ? `?projectId=${encodeURIComponent(wallpaperPack.projectId)}` : ""
  }`;

  const dates = [
    releasedOn && { label: "Released", value: releasedOn },
    updatedOn && { label: "Updated", value: updatedOn },
    publishedOn && { label: "Published", value: publishedOn },
  ].filter(Boolean) as { label: string; value: string }[];

  const imagineOffer =
    currentVariant.offers.find((offer) => offer.offerType === "imagine_starter") ??
    work.offers.find((offer) => offer.offerType === "imagine_starter") ??
    null;
  const storeOffer =
    currentVariant.offers.find((offer) => offer.offerType === "store_product") ??
    work.offers.find((offer) => offer.offerType === "store_product") ??
    null;

  // IMAGINE destination for the violet CTA. Null when no ready starter offer
  // exists.
  const imagineUrl = resolveReadyOfferUrl(
    imagineOffer?.status,
    imagineOffer?.targetUrl
  );

  // Carousel slides: every displayable variant, in the gallery card order
  // (primary first, then sort order).
  const slideVariants = work.variants
    .filter((variant) => variant.status !== "hidden" && variant.originalStorageKey)
    .sort(
      (a, b) =>
        Number(b.isPrimary) - Number(a.isPrimary) ||
        a.sortOrder - b.sortOrder ||
        a.variantNumber - b.variantNumber
    );
  const slides: WorkDetailSlide[] = slideVariants.map((variant) => ({
    variantNumber: variant.variantNumber,
    candidates: getVariantDetailImageCandidates(variant),
    videoUrl: variant.videoUrl,
    videoHasAudio: variant.videoHasAudio,
  }));
  const activeSlideIndex = Math.max(
    0,
    slideVariants.findIndex((variant) => variant.id === currentVariant.id)
  );

  // An MV work is a YouTube video: its page is the player and the song.
  const mv = musicVideoByYoutubeId(currentVariant.youtubeVideoId);
  const hasPack = wallpaperPack && wallpaperPack.wallpapers.length > 0 && !mv;
  const seriesPicker = <GallerySeriesSelect series={seriesOptions} selectedSlug={work.seriesSlug} />;
  const actions = (
    <WorkDetailActions
      editHref={
        work.legacyEpisodeId
          ? `/episodes/${work.displayCode}/edit`
          : null
      }
      imagineUrl={imagineUrl}
      downloadUrl={downloadUrl}
      downloadFilename={downloadFilename}
      storeUrl={resolveOfferUrl(storeOffer?.targetUrl)}
      offer={hasPack ? {
        href: wallpaperHref,
        stateUrl: `${userStateUrl}&purchaseOnly=1`,
        count: wallpaperPack.wallpapers.length,
        devices: [
          wallpaperPack.wallpapers.some(item => item.role.startsWith("mobile_")) && "Mobile",
          wallpaperPack.wallpapers.some(item => item.role.startsWith("pc_")) && "PC",
        ].filter(Boolean).join(" + "),
      } : undefined}
      isVideo={Boolean(currentVariant.videoUrl)}
      // Only Content Factory (Episode) works get IMAGINE templates.
      showImaginePending={work.seriesSlug === "episode"}
    />
  );
  const baseSeo = buildWorkSeo({
    ...workSeoInput(work),
    hasWallpaper: Boolean(wallpaperPack),
    hasImagine: Boolean(imagineUrl),
  });
  const seo = mv ? { ...baseSeo, ...buildMvSeo(mv) } : baseSeo;
  const workPath = `/works/${work.seriesSlug}/${work.displayCode}`;
  const musicVideo = work.seriesSlug === "episode" ? musicVideoForEpisode(work.displayCode) : null;
  const seriesTitle = seriesLabel(work.seriesSlug, work.seriesName);
  const variantImages = slideVariants
    .map((variant) => getVariantDisplayImageCandidates(variant)[0])
    .filter((url): url is string => Boolean(url));
  const primaryVideo = work.primaryVariant?.videoUrl ?? null;
  const jsonLd = jsonLdGraph(
    {
      "@type": "VisualArtwork",
      "@id": `${SITE_URL}${workPath}#artwork`,
      name: `${seriesTitle} ${work.displayCode}`,
      alternateName: work.title,
      headline: seo.headline,
      description: seo.bodyEn[0] ?? seo.description,
      url: absoluteUrl(workPath),
      mainEntityOfPage: absoluteUrl(workPath),
      artform: primaryVideo ? "Motion graphic" : "Digital illustration",
      artMedium: "AI-assisted digital art",
      genre: "Anime-style illustration",
      keywords: work.tags.map((tag) => tag.label).join(", "),
      inLanguage: ["en", "ja"],
      creator: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      isPartOf: {
        "@type": "CreativeWorkSeries",
        name: `WHATIF ${seriesTitle}`,
        url: absoluteUrl(`/works/${work.seriesSlug}`),
      },
      ...(variantImages.length > 0
        ? {
            image: variantImages.map((url, index) => ({
              "@type": "ImageObject",
              contentUrl: url,
              url,
              name: workImageAlt(work, { variant: index + 1 }),
              creator: { "@id": `${SITE_URL}/#organization` },
              creditText: "WHATIF",
              copyrightNotice: "© WHATIF",
            })),
          }
        : {}),
      ...(mv
        ? {
            video: {
              "@type": "VideoObject",
              name: seo.pageTitle,
              description: seo.description,
              thumbnailUrl: youtubeThumbnailUrl(mv),
              uploadDate: mv.publishedAt,
              duration: isoDuration(mv.durationSeconds),
              embedUrl: `https://www.youtube-nocookie.com/embed/${mv.youtubeId}`,
              url: youtubeWatchUrl(mv),
            },
            isBasedOn: absoluteUrl(episodePath(mv)),
          }
        : {}),
      ...(primaryVideo && work.primaryVariant
        ? {
            video: {
              "@type": "VideoObject",
              name: seo.pageTitle,
              description: seo.description,
              contentUrl: primaryVideo,
              thumbnailUrl: variantImages[0],
              uploadDate: work.publishedAt ?? work.createdAt,
            },
          }
        : {}),
      ...(work.publishedAt ? { datePublished: work.publishedAt } : {}),
      ...(work.updatedAt ? { dateModified: work.updatedAt } : {}),
    },
    breadcrumbJsonLd([
      { name: "Works", path: "/works/recommend" },
      { name: seriesTitle, path: `/works/${work.seriesSlug}` },
      { name: `#${work.displayCode}`, path: workPath },
    ])
  );

  return (
    <SavedWorksProvider hydrateUrl={userStateUrl}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-background lg:overflow-hidden">
      <div className="flex flex-col lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="relative h-[58vh] shrink-0 bg-surface/30 lg:h-auto lg:min-h-0">
          {currentVariant.youtubeVideoId ? (
            <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4 lg:p-8">
              <div className="w-full max-w-5xl overflow-hidden rounded-xl">
                <YouTubePlayer
                  videoId={currentVariant.youtubeVideoId}
                  title={mv ? `${mv.titleJa} — ${mv.titleEn}` : work.title}
                  thumbnailUrl={`https://i.ytimg.com/vi/${currentVariant.youtubeVideoId}/maxresdefault.jpg`}
                />
              </div>
            </div>
          ) : slides.length > 1 ? (
            <WorkDetailCarousel
              key={work.id}
              slides={slides}
              activeIndex={activeSlideIndex}
              title={work.title}
              alts={slideVariants.map((_, index) => workImageAlt(work, { variant: index + 1 }))}
              basePath={`/works/${work.seriesSlug}/${work.displayCode}`}
            />
          ) : currentVariant.videoUrl ? (
            <MotionDetailVideo
              key={currentVariant.id}
              src={currentVariant.videoUrl}
              poster={imageCandidates[0] ?? null}
              title={work.title}
              hasAudio={currentVariant.videoHasAudio}
            />
          ) : (
            <EpisodeDetailImage candidates={imageCandidates} alt={seo.alt} />
          )}

          {/* Save button overlaid at the top-right of the image */}
          <div className="absolute right-3 top-14 z-20 sm:right-4">
            <SaveButton workId={work.id} size="detail" />
          </div>

          {/* Top navigation bar overlaid on the image (desktop + mobile) */}
          <div className="absolute inset-x-0 top-0 z-10">
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
              {adjacent.prev ? (
                <Link
                  href={`/works/${work.seriesSlug}/${adjacent.prev.displayCode}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-surface-hover"
                >
                  <svg
                    className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  #{adjacent.prev.displayCode}
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-full border border-border/40 px-3 py-1.5 text-xs text-muted/40">
                  Prev
                </span>
              )}

              {/* Back to the list the visitor came from, where they left it. */}
              <BackToListButton className="btn-press inline-flex items-center justify-center rounded-full border border-border bg-background/70 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.15em] text-foreground backdrop-blur-sm transition-colors hover:bg-surface-hover" />

              {adjacent.next ? (
                <Link
                  href={`/works/${work.seriesSlug}/${adjacent.next.displayCode}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-surface-hover"
                >
                  #{adjacent.next.displayCode}
                  <svg
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-full border border-border/40 px-3 py-1.5 text-xs text-muted/40">
                  Next
                </span>
              )}
            </div>
          </div>

        </div>

        <aside className="flex flex-col border-t border-border bg-background/95 backdrop-blur-sm lg:border-l lg:border-t-0">
          <div className="flex min-h-0 flex-1 flex-col px-6 py-5 lg:overflow-y-auto">
            {!hasPack && <div className="mb-5">{seriesPicker}</div>}

            <div>
              {(!hasPack || !work.title.includes(work.displayCode)) && (
                <p className="font-mono text-lg text-muted">#{work.displayCode}</p>
              )}
              <h1 className="mt-1 text-xl font-bold sm:text-2xl">{work.title}</h1>
              {hasPack && actions}
              {hasPack && <div className="my-5">{seriesPicker}</div>}
              <h2 className="mt-1 text-sm text-muted">{seo.headline}</h2>
              {work.tags.length > 0 && (
                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                    Work Tags
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {work.tags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/works/${work.seriesSlug}?tag=${encodeURIComponent(tag.slug)}`}
                        className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted"
                      >
                        {tag.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {work.summary && (
                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                    Summary
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {work.summary}
                  </p>
                </div>
              )}

              {musicVideo && (
                <div className="mt-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Music Video</p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-border">
                    <YouTubePlayer
                      videoId={musicVideo.youtubeId}
                      title={`${musicVideo.titleJa} — ${musicVideo.titleEn}`}
                      thumbnailUrl={youtubeThumbnailUrl(musicVideo)}
                    />
                  </div>
                  <p className="mt-2 flex items-baseline justify-between gap-3 text-xs">
                    <Link href="/works/mv" className="text-foreground hover:underline">
                      {musicVideo.titleJa} <span className="text-muted">{musicVideo.titleEn}</span>
                    </Link>
                    <a
                      href={youtubeWatchUrl(musicVideo)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-muted hover:text-foreground"
                    >
                      YouTube ↗
                    </a>
                  </p>
                </div>
              )}

              {slideVariants.length > 1 && (
                <div className="mt-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Variants</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {/* Same list as the carousel: variants without an image
                        yet (still preparing) would 404. */}
                    {slideVariants
                      .map((variant) => {
                        const active = variant.id === currentVariant.id;
                        return (
                          <Link
                            key={variant.id}
                            href={`/works/${work.seriesSlug}/${work.displayCode}?variant=${variant.variantNumber}`}
                            className={`btn-press inline-flex min-w-9 items-center justify-center rounded-full border px-3 py-1 text-xs transition-colors ${
                              active
                                ? "border-foreground bg-foreground text-background"
                                : "border-border text-foreground hover:bg-surface-hover"
                            }`}
                          >
                            {variant.variantNumber}
                          </Link>
                        );
                      })}
                  </div>
                </div>
              )}

              <dl className="mt-4 space-y-1.5 text-xs">
                {dates.map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between gap-3">
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">{label}</dt>
                    <dd className="font-mono text-foreground">{value}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">Status</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center gap-1.5 ${work.status === "published" ? "text-foreground" : "text-muted"}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${work.status === "published" ? "bg-foreground" : "bg-muted/50"}`}
                      />
                      {work.status === "published" ? "Published" : "Draft"}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            {mv ? (
              <div className="mt-6 space-y-3 text-sm">
                <p className="text-muted">{mv.titleEn} · {formatDuration(mv.durationSeconds)}</p>
                <p className="text-xs leading-relaxed text-muted">{mv.summaryEn}</p>
                <div className="flex flex-col gap-2">
                  <a
                    href={youtubeWatchUrl(mv)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center justify-center gap-2 rounded-lg bg-[#ff0033] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#e0002d]"
                  >
                    Watch on YouTube ↗
                  </a>
                  <Link
                    href={episodePath(mv)}
                    className="btn-press inline-flex items-center justify-center rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
                  >
                    Artwork: EPISODE {mv.episodeCode}
                  </Link>
                </div>
              </div>
            ) : (
              !hasPack && actions
            )}

            <WorkShare
              url={absoluteUrl(workPath)}
              text={`${work.title.includes(work.displayCode) ? work.title : `${work.title} #${work.displayCode}`} — WHATIF`}
              imageUrl={getVariantDisplayImageCandidates(currentVariant)[0] ?? null}
              itemId={`${work.seriesSlug}/${work.displayCode}`}
            />

            <Suspense fallback={null}>
              <NearbyWallpapers
                seriesSlug={work.seriesSlug}
                workId={work.id}
                sequenceNumber={work.sequenceNumber}
                count={9}
              />
            </Suspense>

            <Suspense fallback={null}>
              <RelatedWorks
                work={work}
                exclude={[adjacent.prev?.id, adjacent.next?.id].filter(
                  (id): id is string => Boolean(id)
                )}
              />
            </Suspense>

            <FollowWhatif />

            <SeoText
              headingEn={mv ? "About this music video" : "About this work"}
              headingJa={mv ? "このミュージックビデオについて" : "この作品について"}
              bodyEn={seo.bodyEn}
              bodyJa={seo.bodyJa}
              className="mt-8 border-t border-border pt-5"
            />
          </div>

        </aside>
      </div>
    </div>
    </SavedWorksProvider>
  );
}
