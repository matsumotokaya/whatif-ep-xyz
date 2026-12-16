import sharp from "sharp";

// 1200×630 share cards for works. Artwork is mostly portrait (4:5 feed
// images, 9:16 motion posters) or square (wallpaper package covers), and
// social networks crop link previews to about 1.91:1 — a raw portrait image
// loses its top and bottom. The card keeps the whole image, centred over a
// blurred, darkened copy of itself.

export const OG_CARD_WIDTH = 1200;
export const OG_CARD_HEIGHT = 630;
const INSET = 20;

// Only our own asset hosts are fetched; the source URL always comes from the
// database, this is a second line of defence.
const ALLOWED_HOSTS = [
  /^assets\.whatif-ep\.xyz$/,
  /^pub-[a-z0-9]+\.r2\.dev$/,
  /^[a-z0-9]+\.supabase\.co$/,
];

export function isAllowedOgSource(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && ALLOWED_HOSTS.some((host) => host.test(hostname));
  } catch {
    return false;
  }
}

export async function composeOgCard(source: Buffer): Promise<Buffer> {
  const background = await sharp(source)
    .resize(OG_CARD_WIDTH, OG_CARD_HEIGHT, { fit: "cover" })
    .blur(36)
    .modulate({ brightness: 0.55 })
    .toBuffer();
  const artwork = await sharp(source)
    .resize({
      width: OG_CARD_WIDTH - INSET * 2,
      height: OG_CARD_HEIGHT - INSET * 2,
      fit: "inside",
    })
    .toBuffer({ resolveWithObject: true });
  return sharp(background)
    .composite([
      {
        input: artwork.data,
        left: Math.round((OG_CARD_WIDTH - artwork.info.width) / 2),
        top: Math.round((OG_CARD_HEIGHT - artwork.info.height) / 2),
      },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

// Path of the card route. `v` changes when the work changes, so social
// networks that cache previews by URL pick up a new image.
export function workOgCardPath(
  seriesSlug: string,
  displayCode: string,
  options: { kind?: "work" | "wallpaper"; variant?: number; version?: string | null } = {}
): string {
  const params = new URLSearchParams();
  if (options.kind === "wallpaper") params.set("kind", "wallpaper");
  if (options.variant && options.variant > 1) params.set("variant", String(options.variant));
  if (options.version) params.set("v", options.version);
  const query = params.toString();
  return (
    `/api/og/works/${encodeURIComponent(seriesSlug)}/${encodeURIComponent(displayCode)}` +
    (query ? `?${query}` : "")
  );
}
