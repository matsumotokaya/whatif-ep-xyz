import type { Language } from "@/context/LanguageContext";

interface Offer {
  buy: string;
  download: string;
  included: string;
  summary: (count: number) => string;
  free: string;
  compare: string;
  original: string;
  paid: string;
}

export const offers: Record<Language, Offer> = {
  ja: {
    buy: "壁紙を購入　$1",
    download: "壁紙をダウンロード",
    included: "追加料金なし",
    summary: (n) => `ロゴなし壁紙 ・ 絵柄1点、${n}サイズ`,
    free: "無料画像を保存",
    compare: "無料画像と壁紙の違い",
    original: "無料　作品ページの画像をそのまま1点保存",
    paid: "壁紙　ロゴ・クレジットなし。端末に合わせて仕上げた画像をまとめてダウンロード",
  },
  en: {
    buy: "Buy wallpaper · $1",
    download: "Download wallpaper",
    included: "Included at no extra cost",
    summary: (n) => `Logo-free wallpaper · 1 design, ${n} ${n === 1 ? "size" : "sizes"}`,
    free: "Save free image",
    compare: "Free image or wallpaper pack?",
    original: "Free · Save one image as shown in the gallery.",
    paid: "Wallpaper · Download device-sized files without logos or credits.",
  },
  "zh-CN": {
    buy: "购买壁纸 · $1",
    download: "下载壁纸",
    included: "无需额外付费",
    summary: (n) => `无标志壁纸 · 1 款，${n} 种尺寸`,
    free: "保存免费图片",
    compare: "免费图片与壁纸有何不同？",
    original: "免费 · 保存作品页上展示的一张图片。",
    paid: "壁纸 · 下载适配设备尺寸的图片，无标志或署名。",
  },
  "zh-TW": {
    buy: "購買桌布 · $1",
    download: "下載桌布",
    included: "無需額外付費",
    summary: (n) => `無標誌桌布 · 1 款，${n} 種尺寸`,
    free: "儲存免費圖片",
    compare: "免費圖片與桌布有何不同？",
    original: "免費 · 儲存作品頁上展示的一張圖片。",
    paid: "桌布 · 下載符合裝置尺寸的圖片，無標誌或署名。",
  },
  ko: {
    buy: "배경화면 구매 · $1",
    download: "배경화면 다운로드",
    included: "추가 비용 없음",
    summary: (n) => `로고 없는 배경화면 · 디자인 1종, 크기 ${n}종`,
    free: "무료 이미지 저장",
    compare: "무료 이미지와 배경화면의 차이",
    original: "무료 · 작품 페이지에 표시된 이미지 한 장을 저장합니다.",
    paid: "배경화면 · 로고와 크레딧 없이 기기 크기에 맞춘 파일을 한 번에 받습니다.",
  },
};
