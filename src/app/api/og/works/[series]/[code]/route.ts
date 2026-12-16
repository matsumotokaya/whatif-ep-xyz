import { NextRequest, NextResponse } from "next/server";
import { composeOgCard, isAllowedOgSource } from "@/lib/og-card";
import { getPublishedWallpaperPack } from "@/lib/wallpaper";
import { getVariantDisplayImageCandidates } from "@/lib/work-images";
import { getWorkBySeriesAndCode } from "@/lib/works";

export const runtime = "nodejs";

// 1200×630 link-preview card for a work (?kind=wallpaper: for its wallpaper
// page). Work cards use the credited display image the detail page already
// shows; wallpaper cards use the package cover, the public sales image the
// wallpaper page shows. The paid wallpaper files are never read here.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ series: string; code: string }> }
) {
  const { series, code } = await params;
  const search = request.nextUrl.searchParams;
  const parsedVariant = Number.parseInt(search.get("variant") ?? "", 10);
  const variantNumber = Number.isFinite(parsedVariant) && parsedVariant > 0 ? parsedVariant : 1;

  const work = await getWorkBySeriesAndCode(series, code);
  if (!work) return NextResponse.json({ error: "Not found." }, { status: 404 });

  let sourceUrl: string | undefined;
  if (search.get("kind") === "wallpaper") {
    const pack = await getPublishedWallpaperPack(series, code, variantNumber);
    sourceUrl = pack?.cover?.publicUrl;
  }
  if (!sourceUrl) {
    const variant =
      work.variants.find(
        (candidate) => candidate.variantNumber === variantNumber && candidate.status !== "hidden"
      ) ?? work.primaryVariant;
    sourceUrl = variant ? getVariantDisplayImageCandidates(variant)[0] : undefined;
  }
  if (!sourceUrl || !isAllowedOgSource(sourceUrl)) {
    return NextResponse.json({ error: "No image." }, { status: 404 });
  }

  let card: Buffer;
  try {
    const upstream = await fetch(sourceUrl, { cache: "no-store" });
    if (!upstream.ok) throw new Error(`upstream ${upstream.status}`);
    card = await composeOgCard(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error(`OG card failed for ${series}/${code}:`, error);
    return NextResponse.json({ error: "Failed to build image." }, { status: 502 });
  }

  return new NextResponse(new Uint8Array(card), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
