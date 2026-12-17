import type { Language } from "@/context/LanguageContext";

interface Offer {
  buy: string;
  download: string;
  included: string;
  summary: (count: number) => string;
}

export const offers: Record<Language, Offer> = {
  ja: {
    buy: "壁紙を購入　$1",
    download: "壁紙をダウンロード",
    included: "追加料金なし",
    summary: (n) => `ロゴなし壁紙 ・ 絵柄1点、${n}サイズ`,
  },
  en: {
    buy: "Buy wallpaper · $1",
    download: "Download wallpaper",
    included: "Included at no extra cost",
    summary: (n) => `Logo-free wallpaper · 1 design, ${n} ${n === 1 ? "size" : "sizes"}`,
  },
  "zh-CN": {
    buy: "购买壁纸 · $1",
    download: "下载壁纸",
    included: "无需额外付费",
    summary: (n) => `无标志壁纸 · 1 款，${n} 种尺寸`,
  },
  "zh-TW": {
    buy: "購買桌布 · $1",
    download: "下載桌布",
    included: "無需額外付費",
    summary: (n) => `無標誌桌布 · 1 款，${n} 種尺寸`,
  },
  ko: {
    buy: "배경화면 구매 · $1",
    download: "배경화면 다운로드",
    included: "추가 비용 없음",
    summary: (n) => `로고 없는 배경화면 · 디자인 1종, 크기 ${n}종`,
  },
};
