// A block of descriptive text in English and Japanese, rendered on the server
// so both languages are in the page HTML. It is deliberately quiet: small,
// muted type that reads as a footnote to the artwork. Visitors browsing in
// Japanese get the Japanese text first (see .seo-text in globals.css).

interface SeoTextProps {
  headingEn?: string;
  headingJa?: string;
  bodyEn: string[];
  bodyJa: string[];
  className?: string;
}

export function SeoText({ headingEn, headingJa, bodyEn, bodyJa, className }: SeoTextProps) {
  if (bodyEn.length === 0 && bodyJa.length === 0) return null;
  return (
    <section className={`seo-text flex flex-col gap-4 text-xs leading-relaxed text-muted ${className ?? ""}`}>
      {bodyEn.length > 0 && (
        <div lang="en" className="seo-text-en space-y-2">
          {headingEn && <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-foreground/70">{headingEn}</h2>}
          {bodyEn.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )}
      {bodyJa.length > 0 && (
        <div lang="ja" className="space-y-2">
          {headingJa && <h2 className="text-[11px] font-semibold tracking-[0.08em] text-foreground/70">{headingJa}</h2>}
          {bodyJa.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )}
    </section>
  );
}
