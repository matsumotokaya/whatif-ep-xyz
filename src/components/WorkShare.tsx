"use client";

import { useState, useSyncExternalStore } from "react";
import { SocialIcon, type SocialIconName } from "@/components/SocialIcons";
import { useLanguage, type Language } from "@/context/LanguageContext";

const COPY: Record<Language, { title: string; copy: string; copied: string; more: string }> = {
  en: { title: "Share", copy: "Copy link", copied: "Copied", more: "More" },
  ja: { title: "シェア", copy: "リンクをコピー", copied: "コピーしました", more: "その他" },
  "zh-CN": { title: "分享", copy: "复制链接", copied: "已复制", more: "更多" },
  "zh-TW": { title: "分享", copy: "複製連結", copied: "已複製", more: "更多" },
  ko: { title: "공유", copy: "링크 복사", copied: "복사됨", more: "더보기" },
};

interface WorkShareProps {
  /** Absolute page URL. */
  url: string;
  /** Short text for the post, e.g. "Halfway to heaven — WHATIF Motion 0018". */
  text: string;
  /** Absolute image URL for Pinterest (the credited display image). */
  imageUrl: string | null;
  /** Analytics item id, e.g. "episode/0471". */
  itemId: string;
}

const noopSubscribe = () => () => {};

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

function track(method: string, itemId: string) {
  (window as GtagWindow).gtag?.("event", "share", {
    method,
    content_type: "work",
    item_id: itemId,
  });
}

// Share links for a work page. Plain intent URLs (no third-party scripts):
// X, Threads, Pinterest (with the image), LINE, copy link, and the device's
// own share sheet where there is one (phones).
export function WorkShare({ url, text, imageUrl, itemId }: WorkShareProps) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  const [copied, setCopied] = useState(false);
  // Known only in the browser; the server render leaves the button out.
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false
  );

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const targets: { name: SocialIconName; label: string; href: string }[] = [
    {
      name: "x",
      label: "X",
      href: `https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}&hashtags=WHATIF`,
    },
    {
      name: "threads",
      label: "Threads",
      href: `https://www.threads.com/intent/post?text=${encodeURIComponent(`${text} ${url}`)}`,
    },
    ...(imageUrl
      ? [{
          name: "pinterest" as const,
          label: "Pinterest",
          href:
            `https://www.pinterest.com/pin/create/button/?url=${encodedUrl}` +
            `&media=${encodeURIComponent(imageUrl)}&description=${encodedText}`,
        }]
      : []),
    {
      name: "line",
      label: "LINE",
      href: `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("copy_link", itemId);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (in-app browsers): nothing useful to show.
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: text, url });
      track("native", itemId);
    } catch {
      // Cancelled by the visitor.
    }
  };

  const buttonClass =
    "btn-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:bg-surface-hover hover:text-foreground";

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="text-xs font-medium text-foreground">{t.title}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {targets.map((target) => (
          <a
            key={target.name}
            href={target.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={target.label}
            title={target.label}
            className={buttonClass}
            onClick={() => track(target.name, itemId)}
          >
            <SocialIcon name={target.name} className="h-4 w-4" />
          </a>
        ))}
        <button
          type="button"
          onClick={copyLink}
          aria-label={t.copy}
          title={t.copy}
          className={buttonClass}
        >
          <SocialIcon name="link" className="h-4 w-4" />
        </button>
        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            aria-label={t.more}
            title={t.more}
            className={buttonClass}
          >
            <SocialIcon name="share" className="h-4 w-4" />
          </button>
        )}
        <span aria-live="polite" className="text-xs text-muted">
          {copied ? t.copied : ""}
        </span>
      </div>
    </div>
  );
}
