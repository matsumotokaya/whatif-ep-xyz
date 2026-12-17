"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { offers } from "./wallpaperOffer";
import { DownloadButton } from "./DownloadButton";

// Localized labels for the work detail aside CTA cluster.
const COPY: Record<
  Language,
  {
    edit: string;
    editIllustration: string;
    editIllustrationPending: string;
    download: string;
    storeItem: string;
    purchased: string;
  }
> = {
  en: {
    edit: "Edit",
    editIllustration: "Edit illustration",
    editIllustrationPending: "Edit illustration: coming soon",
    download: "Download",
    storeItem: "Store Item",
    purchased: "Purchased",
  },
  ja: {
    edit: "編集",
    editIllustration: "イラストを編集",
    editIllustrationPending: "イラストを編集: 準備中",
    download: "ダウンロード",
    storeItem: "ストアアイテム",
    purchased: "購入済み",
  },
  "zh-CN": {
    edit: "编辑",
    editIllustration: "编辑插画",
    editIllustrationPending: "编辑插画：准备中",
    download: "下载",
    storeItem: "商店商品",
    purchased: "已购买",
  },
  "zh-TW": {
    edit: "編輯",
    editIllustration: "編輯插畫",
    editIllustrationPending: "編輯插畫：準備中",
    download: "下載",
    storeItem: "商店商品",
    purchased: "已購買",
  },
  ko: {
    edit: "편집",
    editIllustration: "일러스트 편집",
    editIllustrationPending: "일러스트 편집: 준비 중",
    download: "다운로드",
    storeItem: "스토어 아이템",
    purchased: "구매 완료",
  },
};

// AI sparkles icon (filled), used on the primary "Edit illustration" button.
function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l1.6 4.8L18.4 8.4 13.6 10 12 14.8 10.4 10 5.6 8.4 10.4 6.8z" />
      <path d="M18.5 13.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" />
      <path d="M5 14l.7 2 2 .7-2 .7L5 19.4l-.7-2-2-.7 2-.7z" />
    </svg>
  );
}

// Download icon (down arrow into a tray).
function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
      />
    </svg>
  );
}

interface WorkDetailActionsProps {
  editHref: string | null;
  imagineUrl: string | null;
  downloadUrl: string;
  downloadFilename: string;
  storeUrl: string | null;
  offer?: { href: string; stateUrl: string; count: number; devices: string };
  /** Motion (video) works have no IMAGINE template or still download. */
  isVideo?: boolean;
  /** Show the "Edit illustration (coming)" placeholder when no template exists. */
  showImaginePending?: boolean;
}

export function WorkDetailActions({
  editHref,
  imagineUrl,
  downloadUrl,
  downloadFilename,
  storeUrl,
  offer,
  isVideo = false,
  showImaginePending = true,
}: WorkDetailActionsProps) {
  const { profile } = useAuth();
  const { lang } = useLanguage();
  const t = COPY[lang];
  const isAdmin = profile?.role === "admin";
  const labels = offers[lang];

  return (
    <>
      {offer && <WallpaperOffer key={offer.stateUrl} {...offer} />}
      <div className={offer ? "mt-3 flex flex-col gap-2" : "mt-5 flex flex-col gap-2"}>
        {isAdmin && editHref && (
          <Link
            href={editHref}
            className="btn-press inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            {t.edit}
          </Link>
        )}

        {imagineUrl ? (
          <a
            href={imagineUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.editIllustration}
            className={
              offer
                ? "btn-press inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-hover"
                : "btn-press inline-flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-600"
            }
          >
            <SparklesIcon className="h-4 w-4" />
            {t.editIllustration}
          </a>
        ) : isVideo || !showImaginePending ? null : (
          <span className="inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-sm text-muted">
            <SparklesIcon className="h-4 w-4" />
            {t.editIllustrationPending}
          </span>
        )}

        {!isVideo && (
          <DownloadButton
            url={downloadUrl}
            filename={downloadFilename}
            className={`${offer ? "order-first" : ""} inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover`}
          >
            <DownloadIcon className="h-4 w-4" />
            {offer ? labels.free : t.download}
          </DownloadButton>
        )}

        {storeUrl && (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            {t.storeItem}
          </a>
        )}
      </div>
    </>
  );
}

function WallpaperOffer({
  href,
  stateUrl,
  count,
  devices,
}: NonNullable<WorkDetailActionsProps["offer"]>) {
  const { lang } = useLanguage();
  const { user, loading } = useAuth();
  const labels = offers[lang];
  const [access, setAccess] = useState<{ id: string; purchased: boolean; included: boolean }>();
  const id = user?.id;
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void fetch(stateUrl, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!controller.signal.aborted) {
          setAccess({ id, purchased: data?.purchased === true, included: data?.included === true });
        }
      })
      .catch(() => {
        // The product page rechecks access even if this request fails.
        if (!controller.signal.aborted) setAccess({ id, purchased: false, included: false });
      });
    return () => controller.abort();
  }, [id, stateUrl]);
  const current = id && access?.id === id ? access : undefined;
  const owned = current?.purchased || current?.included;
  return (
    <Link
      href={href}
      className="btn-press mt-3 block rounded-xl border border-border bg-surface p-3 text-center transition-colors hover:bg-surface-hover"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-2">
        <span className="text-sm font-semibold">{labels.summary(count)}</span>
        <span className="text-xs text-muted">{devices}</span>
      </div>
      {owned && (
        <p className="mt-1 text-xs text-muted">
          {current.included ? labels.included : COPY[lang].purchased}
        </p>
      )}
      <span className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-3 text-sm font-semibold text-background">
        {owned ? labels.download : loading || (id && !current) ? "Wallpaper" : labels.buy}
        <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
