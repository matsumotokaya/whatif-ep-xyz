"use client";

import { beginCheckout } from "@/lib/checkout-events";
import { shopEvent } from "@/components/shopEvents";
import { useEffect, useRef, useState } from "react";
import { useLanguage, type Language } from "@/context/LanguageContext";

interface BuyWallpaperButtonProps {
  series: string;
  code: string;
  variant: number;
}

// Localized UI copy. Brand token "$1" is kept intact across languages.
const COPY: Record<Language, { label: string; pending: string; error: string }> = {
  en: {
    label: "Buy for $1",
    pending: "Processing…",
    error: "Could not start the purchase. Please try again later.",
  },
  ja: {
    label: "$1 で購入する",
    pending: "処理中…",
    error: "購入を開始できませんでした。時間をおいてお試しください。",
  },
  "zh-CN": {
    label: "$1 购买",
    pending: "处理中…",
    error: "无法开始购买，请稍后再试。",
  },
  "zh-TW": {
    label: "$1 購買",
    pending: "處理中…",
    error: "無法開始購買，請稍後再試。",
  },
  ko: {
    label: "$1에 구매하기",
    pending: "처리 중…",
    error: "구매를 시작할 수 없습니다. 잠시 후 다시 시도해 주세요.",
  },
};

export default function BuyWallpaperButton({ series, code, variant }: BuyWallpaperButtonProps) {
  const { lang } = useLanguage();
  const labels = COPY[lang];
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const attemptIdRef = useRef<string | null>(null);

  const anchor = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const element = anchor.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPinned(
        !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0),
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  async function handleClick() {
    shopEvent("wallpaper_buy_click", series, code, variant);
    setPending(true);
    setError(false);

    try {
      attemptIdRef.current ??= crypto.randomUUID();
      const response = await fetch(`/api/works/${series}/${code}/wallpaper/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variant, attemptId: attemptIdRef.current }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        url?: string;
        alreadyEntitled?: boolean;
        downloadUrl?: string;
        error?: string;
      };

      // Guest checkout: anonymous visitors go straight to Stripe, so there is
      // no login redirect here anymore.
      if (data.alreadyEntitled && data.downloadUrl) {
        window.location.href = data.downloadUrl;
        return;
      }

      if (response.ok && data.url) {
        beginCheckout(`${series}-${code}-${variant}`);
        window.location.href = data.url;
        return;
      }

      shopEvent("wallpaper_checkout_error", series, code, variant, response.ok ? "invalid_response" : `http_${response.status}`);
      setError(true);
      setPending(false);
    } catch {
      shopEvent("wallpaper_checkout_error", series, code, variant, "network");
      setError(true);
      setPending(false);
    }
  }

  return (
    <div ref={anchor} className="min-h-12">
      <div
        className={
          pinned
            ? "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:border-border max-md:bg-background max-md:p-3 max-md:pb-[max(12px,env(safe-area-inset-bottom))]"
            : ""
        }
      >
        <button
          type="button"
          onClick={handleClick}
          disabled={pending}
          className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ffcc38] px-6 py-3.5 text-sm font-bold text-[#191710] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? labels.pending : labels.label}
        </button>
        {error ? (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {labels.error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
