import sharp from "sharp";
import { type NextRequest } from "next/server";
import { getPublishedWallpaperPack } from "@/lib/wallpaper";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ series: string; code: string }> },
) {
  const { series, code } = await params;
  const query = request.nextUrl.searchParams;
  const variant = Number(query.get("variant"));
  if (!Number.isSafeInteger(variant) || variant < 1) return new Response(null, { status: 400 });
  const pack = await getPublishedWallpaperPack(series, code, variant);
  const file = pack?.wallpapers.find((item) => item.role === query.get("role"));
  if (!file) return new Response(null, { status: 404 });
  try {
    const response = await fetch(file.publicUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return new Response(null, { status: 502 });
    const {
      data,
      info: { width, height },
    } = await sharp(await response.arrayBuffer())
      .resize(640, 640, { fit: "inside", withoutEnlargement: true })
      .toBuffer({ resolveWithObject: true });
    const stamp = Buffer.from(
      `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="mark" width="175" height="85" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><text x="5" y="32" font-family="sans-serif" font-size="15" font-weight="bold" fill="white" stroke="black" stroke-width=".4" opacity=".48">WHATIF SAMPLE</text></pattern></defs><rect width="100%" height="100%" fill="url(#mark)"/></svg>`,
    );
    const preview = await sharp(data)
      .composite([{ input: stamp }])
      .webp({ quality: 78 })
      .toBuffer();
    return new Response(new Uint8Array(preview), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
