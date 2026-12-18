"use client";
import { useSyncExternalStore } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { GA_ID, excludedHere, optOutKey } from "@/lib/interaction-events";
const labels = {
  ja: "このブラウザからのアクセスを解析から除外する",
  en: "Exclude visits from this browser from analytics",
  "zh-CN": "不统计此浏览器的访问",
  "zh-TW": "不統計此瀏覽器的造訪",
  ko: "이 브라우저의 방문을 분석에서 제외",
};
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}
export function VisitExclusion() {
  const { lang } = useLanguage();
  const excluded = useSyncExternalStore(subscribe, excludedHere, () => false);
  return (
    <label className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-sm">
      <input
        type="checkbox"
        className="size-4"
        checked={excluded}
        onChange={(e) => {
          if (e.target.checked) localStorage.setItem(optOutKey, "1");
          else localStorage.removeItem(optOutKey);
          if (GA_ID) Reflect.set(window, "ga-disable-" + GA_ID, true);
          location.reload();
        }}
      />
      {labels[lang]}
    </label>
  );
}
