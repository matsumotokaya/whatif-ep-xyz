"use client";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { FiExternalLink, FiX } from "react-icons/fi";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { sendEvent } from "@/lib/interaction-events";

export const categories = {
  ja: {
    all: "すべての商品",
    wallpaper: "壁紙",
    apparel: "アパレル",
    tee: "長袖Tシャツ",
    sweat: "スウェット",
    past: "販売時の価格",
    archive: "過去にWHATIF STOREで販売したアイテムです。現在は完売しています。",
    store: "STORESで商品を見る",
    close: "閉じる",
    photo: "商品写真",
    featured: "おすすめ順",
  },
  en: {
    all: "All products",
    wallpaper: "Wallpapers",
    apparel: "Apparel",
    tee: "Long-sleeve T-shirt",
    sweat: "Crewneck sweatshirt",
    past: "Original price",
    archive: "Previously available from WHATIF STORE. This item is sold out.",
    store: "View on STORES",
    close: "Close",
    photo: "Product photo",
    featured: "Featured",
  },
  "zh-CN": {
    all: "全部商品",
    wallpaper: "壁纸",
    apparel: "服饰",
    tee: "长袖 T 恤",
    sweat: "圆领卫衣",
    past: "原售价",
    archive: "此商品曾在 WHATIF STORE 销售，目前已售罄。",
    store: "在 STORES 查看商品",
    close: "关闭",
    photo: "商品图片",
    featured: "推荐排序",
  },
  "zh-TW": {
    all: "全部商品",
    wallpaper: "桌布",
    apparel: "服飾",
    tee: "長袖 T 恤",
    sweat: "圓領大學T",
    past: "原售價",
    archive: "此商品曾在 WHATIF STORE 販售，目前已售罄。",
    store: "前往 STORES 查看商品",
    close: "關閉",
    photo: "商品圖片",
    featured: "推薦排序",
  },
  ko: {
    all: "전체 상품",
    wallpaper: "배경화면",
    apparel: "의류",
    tee: "긴팔 티셔츠",
    sweat: "크루넥 스웨트셔츠",
    past: "기존 판매가",
    archive: "WHATIF STORE에서 판매했던 상품으로 현재 품절입니다.",
    store: "STORES에서 보기",
    close: "닫기",
    photo: "상품 사진",
    featured: "추천순",
  },
};

interface Apparel {
  id: string;
  design: string;
  type: "tee" | "sweat";
  price: string;
  storesId: string;
  photos: number;
}
// Only fully sold-out styles. The 6.2 oz tees have purchasable variants on STORES.
export const apparel: Apparel[] = [
  {
    id: "ls-0222",
    design: "EPISODE 222",
    type: "tee",
    price: "¥4,800–5,750",
    storesId: "659ff8ee2d6e8309da228d83",
    photos: 3,
  },
  {
    id: "sw-exp3",
    design: "WTF-EXPERIMENT 0003",
    type: "sweat",
    price: "¥6,900",
    storesId: "656b57f735edb723a2e23e5c",
    photos: 3,
  },
  {
    id: "ls-exp1",
    design: "WTF-EXPERIMENT 0001",
    type: "tee",
    price: "¥3,800–4,050",
    storesId: "658e20771d75b600342bb792",
    photos: 4,
  },
  {
    id: "ls-exp3",
    design: "WTF-EXPERIMENT 0003",
    type: "tee",
    price: "¥4,500–5,000",
    storesId: "65b07086162c1204d7a0d312",
    photos: 3,
  },
];
function title(item: Apparel, lang: Language) {
  return (item.type === "tee" ? "7.1 oz " : "10.0 oz ") + categories[lang][item.type];
}
export function matchesApparel(item: Apparel, terms: string[]) {
  const text = [
    item.design,
    item.id,
    "whatif apparel sold out",
    item.id === "ls-0222" ? "0222" : "",
    item.type === "tee"
      ? "ロンT t-shirt tshirt long sleeve tee ロングスリーブ"
      : "sweatshirt スウェット",
    ...Object.keys(categories).map(
      (key) => categories[key as Language].apparel + " " + title(item, key as Language),
    ),
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => text.includes(term));
}
export function ApparelCard({ item }: { item: Apparel }) {
  const { lang } = useLanguage(),
    t = categories[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [photo, setPhoto] = useState(0);
  const src = (n: number) => `/shop/apparel/${item.id}-${n}.webp`;
  const name = title(item, lang);
  const [opened, setOpened] = useState(false);
  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        aria-haspopup="dialog"
        className="group flex h-full w-full flex-col text-left"
        onClick={() => {
          setPhoto(0);
          setOpened(true);
          dialog.current?.showModal();
          sendEvent("apparel_view", { item_id: item.id });
        }}
      >
        <div className="relative w-full">
          <Image
            width={1000}
            height={1000}
            className="aspect-square w-full object-contain p-2"
            src={src(0)}
            alt=""
          />
          <span className="absolute left-2 top-2 rounded bg-slate-900 px-2 py-1 text-[10px] font-bold tracking-wider text-white sm:text-xs">
            SOLD OUT
          </span>
        </div>
        <span className="flex flex-1 w-full flex-col gap-1 p-3 sm:p-4">
          <span className="text-balance text-sm font-bold group-hover:text-orange-800 sm:text-base">
            {name}
          </span>
          <span className="text-xs text-slate-600">{item.design}</span>
          <span className="mt-auto pt-2 text-xs text-slate-500">{t.past}</span>
          <span className="font-medium text-lg sm:text-xl">{item.price}</span>
          <span className="mt-2 rounded-full border border-slate-300 py-2 text-center text-sm font-semibold group-hover:bg-slate-100">
            {t.photo} ({item.photos})
          </span>
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={heading}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-3xl rounded-xl bg-white text-slate-950 shadow-xl backdrop:bg-slate-950/60 overscroll-contain"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="relative grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <button
            type="button"
            aria-label={t.close}
            onClick={() => dialog.current?.close()}
            className="absolute right-2 top-2 grid size-10 place-items-center rounded-full border border-slate-200 bg-white"
          >
            <FiX size={20} />
          </button>
          {opened && (
            <div className="min-w-0">
              <Image
                width={1000}
                height={1000}
                src={src(photo)}
                alt={name + " · " + item.design + " · " + (photo + 1)}
                className="mx-auto aspect-square max-h-[38dvh] w-full object-contain sm:max-h-none"
              />
              <div className="mt-3 flex justify-center gap-2">
                {Array.from({ length: item.photos }, (_, n) => (
                  <button
                    key={n}
                    aria-label={t.photo + " " + (n + 1)}
                    aria-pressed={photo === n}
                    className="rounded-md border-2 border-slate-200 p-1 aria-pressed:border-sky-700"
                    onClick={() => setPhoto(n)}
                  >
                    <Image
                      src={src(n)}
                      alt=""
                      width={54}
                      height={54}
                      className="size-12 object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="self-center sm:py-6">
            <strong className="text-xs tracking-widest text-slate-600">SOLD OUT</strong>
            <h2 id={heading} className="mt-2 text-xl font-bold">
              {name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{item.design}</p>
            <p className="my-4 text-xl font-medium">
              <span className="mr-2 text-xs text-slate-500">{t.past}</span>
              {item.price}
            </p>
            <p className="border-t border-slate-200 pt-4 text-sm leading-relaxed">{t.archive}</p>
            <a
              href={"https://whatif.stores.jp/items/" + item.storesId}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-800 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.store} <FiExternalLink />
            </a>
          </div>
        </div>
      </dialog>
    </article>
  );
}
