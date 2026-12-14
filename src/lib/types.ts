export interface Episode {
  id: number;
  number: string; // "0001" format
  title: string;
  category: string;
  hasOriginalPng: boolean;
  hasThumbnailJpg: boolean;
  productUrl: string | null;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
  originalStorageKey: string;
  thumbnailStorageKey: string | null;
  isPublished: boolean;
  publishedAt: string | null;
}

export interface EpisodesData {
  episodes: Episode[];
  total: number;
  lastUpdated: string;
}

export interface EpisodeRow {
  id: number;
  number: string;
  title: string;
  category: string;
  product_url: string | null;
  released_on: string | null;
  original_storage_key: string;
  thumbnail_storage_key: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type GallerySeriesSlug =
  | "episode"
  | "motion"
  | "experiment";

// hidden: an existing, once-published work taken off the site on purpose. Unlike a
// missing number it keeps its number, images and records, and publishing it
// again from Content Factory or the episode editor does not bring it back.
export type WorkStatus = "draft" | "published" | "hidden" | "archived";
export type WorkVariantStatus = "ready" | "preparing" | "hidden";
export type WorkVariantType = "image" | "scene" | "angle" | "edit" | "video";
export type WorkOfferType =
  | "wallpaper"
  | "imagine_starter"
  | "imagine_template"
  | "store_product";
export type WorkOfferPlanType = "public" | "free" | "premium" | "paid";
export type WorkOfferStatus = "ready" | "preparing" | "requested" | "hidden";

export interface GallerySeries {
  id: string;
  slug: string;
  name: string;
  routeBase: string;
  numberPadding: number;
  sortOrder: number;
  isPublic: boolean;
  workCount: number;
}

export interface WorkOffer {
  id: string;
  workId: string;
  variantId: string | null;
  offerType: WorkOfferType;
  planType: WorkOfferPlanType;
  status: WorkOfferStatus;
  title: string | null;
  description: string | null;
  targetRef: string | null;
  targetUrl: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkTag {
  id: string;
  slug: string;
  label: string;
  tagType: string;
}

export interface WorkVariant {
  id: string;
  workId: string;
  variantNumber: number;
  displayCode: string;
  title: string | null;
  caption: string | null;
  variantType: WorkVariantType;
  originalStorageKey: string | null;
  thumbnailStorageKey: string | null;
  width: number | null;
  height: number | null;
  status: WorkVariantStatus;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  feedImageUrl?: string | null;
  // Lightweight credited feed thumbnail (Content Factory feed_thumb output).
  // Null when no published feed_thumb exists for this variant.
  feedThumbUrl?: string | null;
  /** Silent full-size MP4 for Motion works (public URL). Null for still images. */
  videoUrl: string | null;
  /** Silent small MP4 autoplayed on gallery cards. */
  videoPreviewUrl: string | null;
  /** True when videoUrl keeps its soundtrack (detail page offers unmute). */
  videoHasAudio: boolean;
  /** YouTube video id (MV series): played with the YouTube player. */
  youtubeVideoId: string | null;
  offers: WorkOffer[];
}

export interface Work {
  id: string;
  seriesId: string;
  seriesSlug: string;
  seriesName: string;
  legacyEpisodeId: number | null;
  sequenceNumber: number;
  displayCode: string;
  slug: string | null;
  title: string;
  themeCategory: string;
  summary: string | null;
  releasedOn: string | null;
  status: WorkStatus;
  publishedAt: string | null;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  variants: WorkVariant[];
  offers: WorkOffer[];
  tags: WorkTag[];
  primaryVariant: WorkVariant | null;
  // Content Factory feed image (instagram_feed output) used for gallery cards.
  // Null when no published feed exists; cards then fall back to the variant image.
  feedImageUrl?: string | null;
  // Lightweight credited feed thumbnail (feed_thumb output) for the list grid.
  // Null for older works; the grid then uses feedImageUrl/fallbacks (optimized).
  feedThumbUrl?: string | null;
}

// ─── Lightweight DTO for gallery list cards ───────────────────────────────────
// Derived server-side from a full Work; sent in the RSC payload instead of the
// full nested Work so we avoid shipping variants/offers to every card.
export interface WorkListItem {
  id: string;
  seriesSlug: string;
  displayCode: string;
  title: string;
  themeCategory: string;
  tags: WorkTag[];
  sequenceNumber: number;
  /**
   * Pre-sized credited feed thumbnail served `unoptimized` (bypasses Vercel
   * Image Optimization). Null for older works without a feed_thumb output.
   */
  feedThumbUrl: string | null;
  /**
   * List-image fallback chain. The normalized gallery thumbnail is first,
   * followed by feedImageUrl and legacy variant assets. Used when feedThumbUrl
   * is null or fails to load.
   */
  imageCandidates: string[];
  hasWallpaperOffer: boolean;
  hasStarterOffer: boolean;
  /**
   * Card width / height. From the primary variant's stored dimensions; 4/5
   * when unknown (legacy list thumbnails are normalized to 4:5).
   */
  aspectRatio: number;
  /**
   * Present only for works with more than one ready variant: one entry per
   * variant (primary first) so the card can show a Pinterest-style carousel.
   */
  slides?: WorkCardSlide[];
  /** Present when the primary variant is a video (Motion series). */
  video?: WorkCardVideo;
  /** YouTube video id when the work is a music video (MV series). */
  youtubeVideoId?: string | null;
}

export interface WorkCardVideo {
  /** Small silent MP4 for muted in-view autoplay. */
  previewUrl: string;
  posterUrl: string | null;
}

export interface WorkCardSlide {
  variantNumber: number;
  /** Image fallback chain for this variant, lightest first. */
  candidates: string[];
}

export interface WorkListPage {
  items: WorkListItem[];
  total: number;
  limit: number;
  hasMore: boolean;
  nextCursor: number | null;
}

export interface WorkTagFilter {
  id: string;
  label: string;
  count: number;
}

export interface WorkFilterMeta {
  total: number;
  maxSequence: number;
  tagFilters: WorkTagFilter[];
}

// Minimal DTO for the detail-page "other wallpapers" strip: a published
// wallpaper pack's cover image plus the info needed to link to its page.
export interface WallpaperCoverItem {
  id: string;
  seriesSlug: string;
  displayCode: string;
  title: string;
  variantNumber: number;
  coverUrl: string;
}

export interface WorkSeriesRow {
  id: string;
  slug: string;
  name: string;
  route_base: string;
  number_padding: number;
  sort_order: number;
  is_public: boolean;
}

export interface WorkRow {
  id: string;
  series_id: string;
  legacy_episode_id: number | null;
  sequence_number: number;
  display_code: string;
  slug: string | null;
  title: string;
  theme_category: string;
  summary: string | null;
  released_on: string | null;
  status: WorkStatus;
  published_at: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkTagRow {
  id: string;
  slug: string;
  label: string;
  tag_type: string;
}

export interface WorkVariantRow {
  id: string;
  work_id: string;
  variant_number: number;
  display_code: string;
  title: string | null;
  caption: string | null;
  variant_type: WorkVariantType;
  original_storage_key: string | null;
  thumbnail_storage_key: string | null;
  width: number | null;
  height: number | null;
  status: WorkVariantStatus;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
  video_storage_key: string | null;
  video_preview_storage_key: string | null;
  video_has_audio: boolean | null;
  youtube_video_id?: string | null;
}

export interface WorkOfferRow {
  id: string;
  work_id: string;
  variant_id: string | null;
  offer_type: WorkOfferType;
  plan_type: WorkOfferPlanType;
  status: WorkOfferStatus;
  title: string | null;
  description: string | null;
  target_ref: string | null;
  target_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
