"use client";

import Link from "next/link";
import { useState } from "react";
import type { RelatedWorkItem } from "@/lib/works";
import { useLanguage, type Language } from "@/context/LanguageContext";

// "More like this" when tags chose the works; untagged works (Motion, MV)
// fall back to neighbours in the series.
const COPY: Record<Language, { similar: string; more: string }> = {
  en: { similar: "More like this", more: "More works" },
  ja: { similar: "似ている作品", more: "その他の作品" },
  "zh-CN": { similar: "相似作品", more: "更多作品" },
  "zh-TW": { similar: "相似作品", more: "更多作品" },
  ko: { similar: "비슷한 작품", more: "다른 작품" },
};

// One thumbnail with its own fallback chain (list thumbs may be missing for
// older works; the variant's own thumbnail and original come next).
function Thumb({ item }: { item: RelatedWorkItem }) {
  const [index, setIndex] = useState(0);
  const src = item.imageCandidates[index];
  if (!src) {
    return (
      <span className="flex h-full items-center justify-center font-mono text-xs text-muted">
        #{item.displayCode}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${item.title} #${item.displayCode}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setIndex((current) => current + 1)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
    />
  );
}

export function RelatedWorksGrid({ items }: { items: RelatedWorkItem[] }) {
  const { lang } = useLanguage();
  if (items.length === 0) return null;

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="text-xs font-medium text-foreground">{items.some((item) => item.matchedByTags) ? COPY[lang].similar : COPY[lang].more}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/works/${item.seriesSlug}/${item.displayCode}`}
            aria-label={`#${item.displayCode} ${item.title}`}
            className="group relative block aspect-[4/5] overflow-hidden rounded-md border border-border bg-surface"
          >
            <Thumb item={item} />
            {item.isVideo && (
              <span className="absolute right-1 top-1 rounded bg-black/55 px-1 text-[9px] font-medium text-white">
                ▶
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
