// Gallery sync for Content Factory publishes, ported from IMAGINE (M4).
//
// Differences from the IMAGINE original (imagine/src/utils/gallerySync.ts):
// - `imagine_starter` offers now write a RELATIVE target_url
//   (`/edit?template=<id>`) instead of `https://app.whatif-ep.xyz/banner?...`.
//   The editor lives on the same origin as the Gallery, so the offer link is
//   internal navigation.
// - Output URL resolution goes through the single asset module (resolveAsset)
//   instead of the removed provider-based resolveAssetUrl.
//
// NOTE(cleanup): work_variants.original_storage_key / thumbnail_storage_key still
// receive a RESOLVED absolute URL here. The Gallery-side variant resolver
// (src/lib/work-images.ts) treats bare keys as r2-legacy bucket keys, so a
// `user-images/...` R2-assets key cannot be stored yet without changing that
// resolver. Moving work_variants to provider-aware keys remains a follow-up
// together with the production_outputs storage_key consolidation.

import { getSupabase } from './supabase';
import { resolveAsset } from '@/lib/asset';
import type { StorageProvider } from './assetUrl';
import type { ProductionProjectSummary } from '../types/production-project';

type GallerySeriesRow = {
  id: string;
  slug: string;
  name: string;
};

type WorkRow = {
  id: string;
  title: string;
  theme_category: string;
  summary: string | null;
  released_on: string | null;
  legacy_episode_id: number | null;
  is_featured: boolean;
  status: string;
};

type WorkVariantRow = {
  id: string;
  title: string | null;
  caption: string | null;
};

type WorkOfferRow = {
  id: string;
};

type ProductionOutputRow = {
  role: string;
  storage_provider: string | null;
  storage_bucket: string | null;
  storage_path: string | null;
  width: number | null;
  height: number | null;
  status: string;
};

const WALLPAPER_OUTPUT_ROLES = [
  'mobile_hd',
  'mobile_qhd',
  'pc_hd',
  'pc_qhd',
  'package_cover',
] as const;

function buildWorkSlug(seriesSlug: string, displayCode: string): string {
  return `${seriesSlug}-${displayCode}`.toLowerCase();
}

// Single-origin editor entry (was https://app.whatif-ep.xyz/banner?template=).
function buildImagineStarterTargetUrl(templateId: string): string {
  return `/edit?template=${templateId}`;
}

function buildWallpaperTargetUrl(
  seriesSlug: string,
  displayCode: string,
  variantNumber: number,
): string {
  return variantNumber > 1
    ? `/works/${seriesSlug}/${displayCode}/wallpaper?variant=${variantNumber}`
    : `/works/${seriesSlug}/${displayCode}/wallpaper`;
}

// Resolve a production_outputs row (provider + logical bucket + bare path,
// the current "healthy" shape) to a public URL. R2 rows resolve through the
// logical-bucket-prefixed key; legacy supabase rows through the bare-key
// fallback of the same resolver.
function resolveOutputPublicUrl(
  provider: StorageProvider | null,
  bucket: string,
  path: string,
): string {
  if (provider === 'r2') {
    return resolveAsset(`${bucket}/${path}`);
  }
  return resolveAsset(path, {
    legacyBucket: bucket === 'default-images' ? 'default-images' : 'user-images',
  });
}

async function loadSeries(slug: string): Promise<GallerySeriesRow> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('work_series')
    .select('id, slug, name')
    .eq('slug', slug)
    .single();

  if (error || !data) {
    throw new Error(`Failed to resolve gallery work series "${slug}".`);
  }

  return data as GallerySeriesRow;
}

async function loadCurrentOutputs(projectId: string): Promise<ProductionOutputRow[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('production_outputs')
    .select('role, storage_provider, storage_bucket, storage_path, width, height, status')
    .eq('project_id', projectId)
    .eq('is_current', true);

  if (error) {
    throw error;
  }

  return (data ?? []) as ProductionOutputRow[];
}

export async function syncGalleryWorkFromProductionProject(
  project: ProductionProjectSummary,
): Promise<{ workId: string; variantId: string }> {
  const supabase = await getSupabase();
  const series = await loadSeries(project.project.work_series_slug);
  const outputs = await loadCurrentOutputs(project.project.id);

  const feedOutput = outputs.find(
    (output) =>
      output.role === 'instagram_feed' &&
      output.status === 'ready' &&
      output.storage_bucket &&
      output.storage_path,
  );

  if (!feedOutput?.storage_bucket || !feedOutput.storage_path) {
    throw new Error('Gallery sync requires a ready instagram_feed output.');
  }

  const wallpaperPackReady = WALLPAPER_OUTPUT_ROLES.every((role) =>
    outputs.some((output) => output.role === role && output.status === 'ready'),
  );

  const displayCode = project.project.work_display_code;
  const variantNumber = project.project.variant_number;
  const fallbackTitle = `${series.name} ${displayCode}`;
  const feedPublicUrl = resolveOutputPublicUrl(
    (feedOutput.storage_provider as StorageProvider | null) ?? 'supabase',
    feedOutput.storage_bucket,
    feedOutput.storage_path,
  );

  const existingWorkQuery = supabase
    .from('works')
    .select('id, title, theme_category, summary, released_on, legacy_episode_id, is_featured, status');

  const { data: existingWorkData, error: existingWorkError } = project.project.work_id
    ? await existingWorkQuery
        .eq('id', project.project.work_id)
        .maybeSingle()
    : await existingWorkQuery
        .eq('series_id', series.id)
        .eq('display_code', displayCode)
        .maybeSingle();

  if (existingWorkError) {
    throw existingWorkError;
  }

  const existingWork = existingWorkData as WorkRow | null;

  const workPayload = {
    series_id: series.id,
    legacy_episode_id: existingWork?.legacy_episode_id ?? null,
    sequence_number: project.project.work_number,
    display_code: displayCode,
    slug: buildWorkSlug(project.project.work_series_slug, displayCode),
    title: existingWork?.title?.trim() ? existingWork.title : fallbackTitle,
    theme_category: existingWork?.theme_category ?? '',
    summary: existingWork?.summary ?? null,
    released_on: existingWork?.released_on ?? null,
    // A work hidden on purpose stays hidden when a variant is (re)published.
    status: existingWork?.status === 'hidden' ? 'hidden' : 'published',
    published_at: new Date().toISOString(),
    is_featured: existingWork?.is_featured ?? false,
  };

  let workId = existingWork?.id ?? null;
  if (workId) {
    const { error } = await supabase
      .from('works')
      .update(workPayload)
      .eq('id', workId);

    if (error) {
      throw error;
    }
  } else {
    const { data, error } = await supabase
      .from('works')
      .insert(workPayload)
      .select('id')
      .single();

    if (error || !data) {
      throw error ?? new Error('Failed to create gallery work.');
    }

    workId = data.id;
  }

  if (!workId) {
    throw new Error('Failed to resolve gallery work id.');
  }

  const existingVariantQuery = supabase
    .from('work_variants')
    .select('id, title, caption');

  const { data: existingVariantData, error: existingVariantError } = project.project.variant_id
    ? await existingVariantQuery
        .eq('id', project.project.variant_id)
        .maybeSingle()
    : await existingVariantQuery
        .eq('work_id', workId)
        .eq('variant_number', variantNumber)
        .maybeSingle();

  if (existingVariantError) {
    throw existingVariantError;
  }

  const existingVariant = existingVariantData as WorkVariantRow | null;

  if (variantNumber === 1) {
    const { error } = await supabase
      .from('work_variants')
      .update({ is_primary: false })
      .eq('work_id', workId)
      .neq('variant_number', 1);

    if (error) {
      throw error;
    }
  }

  const variantPayload = {
    work_id: workId,
    variant_number: variantNumber,
    display_code: `${displayCode}-${variantNumber}`,
    title: existingVariant?.title ?? null,
    caption: existingVariant?.caption ?? null,
    variant_type: 'image',
    original_storage_key: feedPublicUrl,
    thumbnail_storage_key: feedPublicUrl,
    width: feedOutput.width,
    height: feedOutput.height,
    status: 'ready',
    sort_order: variantNumber,
    is_primary: variantNumber === 1,
  };

  let variantId = existingVariant?.id ?? null;
  if (variantId) {
    const { error } = await supabase
      .from('work_variants')
      .update(variantPayload)
      .eq('id', variantId);

    if (error) {
      throw error;
    }
  } else {
    const { data, error } = await supabase
      .from('work_variants')
      .insert(variantPayload)
      .select('id')
      .single();

    if (error || !data) {
      throw error ?? new Error('Failed to create gallery variant.');
    }

    variantId = data.id;
  }

  if (!variantId) {
    throw new Error('Failed to resolve gallery variant id.');
  }

  if (project.project.work_id !== workId || project.project.variant_id !== variantId) {
    const { error: relinkError } = await supabase
      .from('production_projects')
      .update({
        work_id: workId,
        variant_id: variantId,
      })
      .eq('id', project.project.id);

    if (relinkError) {
      throw relinkError;
    }
  }

  const wallpaperOfferPayload = {
    work_id: workId,
    variant_id: variantId,
    offer_type: 'wallpaper',
    plan_type: 'premium',
    status: wallpaperPackReady ? 'ready' : 'preparing',
    title: 'Wallpaper Pack',
    description: 'Published from Content Factory production outputs.',
    target_ref: project.project.id,
    target_url: wallpaperPackReady
      ? buildWallpaperTargetUrl(project.project.work_series_slug, displayCode, variantNumber)
      : null,
    sort_order: 1,
  };

  const { data: existingWallpaperOfferData, error: existingWallpaperOfferError } = await supabase
    .from('work_offers')
    .select('id')
    .eq('variant_id', variantId)
    .eq('offer_type', 'wallpaper')
    .maybeSingle();

  if (existingWallpaperOfferError) {
    throw existingWallpaperOfferError;
  }

  let wallpaperOfferId = (existingWallpaperOfferData as WorkOfferRow | null)?.id ?? null;
  if (wallpaperOfferId) {
    const { error } = await supabase
      .from('work_offers')
      .update(wallpaperOfferPayload)
      .eq('id', wallpaperOfferId);

    if (error) {
      throw error;
    }
  } else {
    const { data, error } = await supabase
      .from('work_offers')
      .insert(wallpaperOfferPayload)
      .select('id')
      .single();

    if (error || !data) {
      throw error ?? new Error('Failed to create gallery wallpaper offer.');
    }

    wallpaperOfferId = data.id;
  }

  if (wallpaperOfferId) {
    const { error } = await supabase
      .from('production_delivery_packages')
      .update({ gallery_offer_ref: wallpaperOfferId })
      .eq('project_id', project.project.id);

    if (error) {
      throw error;
    }
  }

  return { workId, variantId };
}

// Upsert the imagine_starter offer that lights up the Gallery "Edit in IMAGINE"
// button. Keyed on variant_id + offer_type to mirror the wallpaper offer above.
// The target_url embeds the promoted template id as an internal /edit link.
export async function upsertImagineStarterOffer(params: {
  workId: string;
  variantId: string;
  templateId: string;
}): Promise<void> {
  const supabase = await getSupabase();

  const offerPayload = {
    work_id: params.workId,
    variant_id: params.variantId,
    offer_type: 'imagine_starter',
    // Free: the feed starter template is open to everyone (the Gallery links it
    // out and the IMAGINE premium guard no longer blocks guests/free users).
    plan_type: 'free',
    status: 'ready',
    title: 'Edit in IMAGINE',
    description: 'Published from Content Factory production outputs.',
    target_ref: params.templateId,
    target_url: buildImagineStarterTargetUrl(params.templateId),
    sort_order: 2,
  };

  const { data: existingOfferData, error: existingOfferError } = await supabase
    .from('work_offers')
    .select('id')
    .eq('variant_id', params.variantId)
    .eq('offer_type', 'imagine_starter')
    .maybeSingle();

  if (existingOfferError) {
    throw existingOfferError;
  }

  const existingOfferId = (existingOfferData as WorkOfferRow | null)?.id ?? null;
  if (existingOfferId) {
    const { error } = await supabase
      .from('work_offers')
      .update(offerPayload)
      .eq('id', existingOfferId);

    if (error) {
      throw error;
    }
  } else {
    const { error } = await supabase
      .from('work_offers')
      .insert(offerPayload);

    if (error) {
      throw error;
    }
  }
}
