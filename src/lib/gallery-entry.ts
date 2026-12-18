// Never accept an arbitrary return URL from an editor link.
export function galleryEntry(value: string | null) {
  const parts = value?.match(/^([a-z0-9-]{1,50}):([a-zA-Z0-9_-]{1,40}):([1-9]\d{0,5})(:pack)?$/);
  if (!parts) return null;
  const [, series, code, variant, pack] = parts;
  const path = `/works/${series}/${code}`;
  const query = variant === "1" ? "" : "?variant=" + variant;
  return {
    workHref: path + query,
    packHref: pack ? path + "/wallpaper" + query : null,
    itemId: [series, code, variant].join("-"),
    suffix: "?fromWork=" + encodeURIComponent(parts[0]),
  };
}

export function galleryEditorHref(href: string, source: string) {
  const url = new URL(href, "https://whatif-ep.xyz");
  if (
    url.origin !== "https://whatif-ep.xyz" ||
    url.pathname !== "/edit" ||
    !url.searchParams.has("template")
  )
    return href;
  if (galleryEntry(source)) url.searchParams.set("fromWork", source);
  return url.pathname + url.search;
}
