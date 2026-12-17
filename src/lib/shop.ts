import "server-only";
import { getWorksBySeries } from "@/lib/works";
import { listWallpaperPacks, wallpaperCoverProxyUrl } from "@/lib/wallpaper";

export async function getCatalog(series: string) {
  const [works, packs] = await Promise.all([getWorksBySeries(series), listWallpaperPacks(series)]);
  const inventory = new Map(packs.map((p) => [p.code + ":" + p.variant, p.count]));
  const items = works.flatMap((work) =>
    work.variants.flatMap(({ variantNumber: variant }) => {
      const code = work.displayCode;
      const count = inventory.get(code + ":" + variant);
      return count
        ? [
            {
              series,
              code,
              variant,
              title: work.title,
              tags: work.tags.map((t) => t.label),
              count,
              cover: wallpaperCoverProxyUrl(series, code, variant),
            },
          ]
        : [];
    }),
  );
  return items;
}
export async function getRelated(series: string, code: string) {
  const items = await getCatalog(series);
  const seen = new Set([code]);
  return items
    .sort(
      (a, b) => Math.abs(Number(a.code) - Number(code)) - Math.abs(Number(b.code) - Number(code)),
    )
    .filter((item) => {
      if (seen.has(item.code)) return false;
      seen.add(item.code);
      return true;
    })
    .slice(0, 4);
}
