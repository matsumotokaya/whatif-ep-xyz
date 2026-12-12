"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { lastGalleryList, requestGalleryRestore } from "@/lib/gallery-return";

const LABEL: Record<Language, string> = {
  en: "Back",
  ja: "一覧へ",
  "zh-CN": "返回列表",
  "zh-TW": "返回列表",
  ko: "목록으로",
};

// Fallback when the visitor did not come from a list (a shared link, a
// search result): the Works top.
const FALLBACK_LIST = "/works/recommend";

/**
 * Returns to the gallery list the visitor was browsing, with the cards they
 * had loaded and at the position they left. Without such a list it opens the
 * Works top.
 */
export function BackToListButton({ className }: { className?: string }) {
  const router = useRouter();
  const { lang } = useLanguage();

  return (
    <Link
      href={FALLBACK_LIST}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        const list = lastGalleryList();
        if (!list) return;
        event.preventDefault();
        requestGalleryRestore(list);
        router.push(list, { scroll: false });
      }}
      className={className}
    >
      {LABEL[lang]}
    </Link>
  );
}
