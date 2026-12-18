"use client";
import Link from "next/link";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FiHeart, FiShoppingBag, FiSearch, FiPackage, FiLock } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";
import { shopCopy } from "@/components/shopCopy";
import { shopEvent } from "@/components/shopEvents";
import { apparel, ApparelCard, categories, matchesApparel } from "./Apparel";
import { offers } from "@/components/wallpaperOffer";

function useCopy() {
  return shopCopy[useLanguage().lang];
}
export function ShopBar({ query = "" }: { query?: string }) {
  const t = useCopy();
  return (
    <nav aria-label={t.shop} className="bg-[#162537] text-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:gap-7 md:px-7">
        <Link href="/shop" className="flex items-center gap-2 font-bold md:text-xl">
          <FiShoppingBag className="text-amber-300" size={22} />
          {t.shop}
        </Link>
        <form
          key={query}
          role="search"
          action="/shop"
          className="order-last flex w-full overflow-hidden rounded-md bg-white focus-within:ring-2 focus-within:ring-orange-400 md:order-none md:w-auto md:flex-1"
        >
          <input
            name="q"
            type="search"
            maxLength={80}
            defaultValue={query}
            aria-label={t.search}
            placeholder={t.search}
            className="min-w-0 flex-1 px-3 py-2 text-base text-slate-950 outline-none"
          />
          <button
            aria-label={t.search}
            className="grid w-14 place-items-center bg-[#ffbe60] text-slate-950 hover:bg-orange-300"
          >
            <FiSearch size={21} />
          </button>
        </form>
        <Link
          href="/shop?saved=1"
          className="ml-auto flex items-center gap-1 text-xs font-semibold hover:underline md:text-sm"
        >
          <FiHeart size={17} />
          {t.saved}
        </Link>
        <Link
          href="/account#purchases"
          className="flex items-center gap-1 text-xs font-semibold hover:underline md:text-sm"
        >
          <FiPackage size={17} />
          {t.orders}
        </Link>
      </div>
    </nav>
  );
}

const key = "whatif.shop.saved";
function read() {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
function useSaved() {
  // null distinguishes server HTML from an interactive, empty favorites list.
  const snapshot = useSyncExternalStore<string | null>(subscribe, read, () => null);
  return snapshot === null ? null : snapshot.split(",").filter(Boolean);
}
export function Save({ id }: { id: string }) {
  const ids = useSaved(),
    active = ids?.includes(id) ?? false,
    t = useCopy();
  return (
    <button
      disabled={ids === null}
      aria-label={t.saved + " " + id}
      aria-pressed={active}
      title={t.local}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 aria-pressed:text-red-600"
      onClick={() => {
        if (!ids) return;
        try {
          localStorage.setItem(
            key,
            (active ? ids.filter((v) => v !== id) : [...ids, id]).join(","),
          );
          window.dispatchEvent(new Event(key));
        } catch {
          /* storage disabled */
        }
      }}
    >
      <FiHeart size={19} fill={active ? "currentColor" : "none"} />
    </button>
  );
}

export function HowTo() {
  const t = useCopy();
  return (
    <section className="mt-7 border-y border-slate-200 py-6">
      <h2 className="text-xl font-bold">{t.how}</h2>
      <ol className="mt-4 grid gap-4 text-sm leading-relaxed md:grid-cols-3">
        {t.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 font-bold">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}

export interface Product {
  series: string;
  code: string;
  variant: number;
  title: string;
  cover: string;
  count: number;
  tags: string[];
}
export function ProductCard({ item }: { item: Product }) {
  const { series, code, variant, title, cover, count } = item;
  const { lang } = useLanguage(),
    t = shopCopy[lang];
  return (
    <article className="relative overflow-hidden rounded-lg border border-slate-200 bg-white">
      <Link
        prefetch={false}
        href={`/works/${series}/${code}/wallpaper${variant > 1 ? "?variant=" + variant : ""}`}
        onClick={() => shopEvent("select_item", series, code, variant)}
        className="group flex h-full flex-col"
      >
        <Image
          width={500}
          height={500}
          sizes="(max-width: 639px) 50vw, (max-width: 1024px) 32vw, 275px"
          src={cover}
          alt=""
          className="aspect-square w-full bg-slate-50 object-contain"
        />
        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <h2 className="text-sm font-bold group-hover:text-orange-800 sm:text-base">
            {title} / {variant}
          </h2>
          <p className="mt-1 text-xs text-slate-600">{offers[lang].summary(count)}</p>
          <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
            <b className="text-2xl font-medium">$1</b>
            <span className="text-xs text-slate-600">USD · {t.once}</span>
          </p>
          <span className="mt-3 block rounded-full bg-[#ffda32] py-2.5 text-center text-sm font-medium group-hover:bg-[#ffca18]">
            {t.detail}
          </span>
        </div>
      </Link>
      <div className="absolute top-2 left-2">
        <Save id={series + "-" + code + "-" + variant} />
      </div>
    </article>
  );
}

export default function Shop({
  items,
  filters,
}: {
  items: Product[];
  filters: Record<string, string>;
}) {
  const t = useCopy(),
    router = useRouter(),
    saved = useSaved() ?? [];
  const { lang } = useLanguage();
  const c = categories[lang];
  const { q = "", tag = "", order = "", saved: only, page } = filters;
  const category =
    only === "1" || tag || filters.category === "wallpapers"
      ? "wallpapers"
      : filters.category === "apparel"
        ? "apparel"
        : "";
  const clothingOnly = category === "apparel";
  const terms = q.toLowerCase().replace(/^#/, "").split(/\s+/);
  const tags = Array.from(new Set(items.flatMap((item) => item.tags))).sort();
  const wallpapers = clothingOnly
    ? []
    : items.filter((item) => {
        const text = [item.title, item.code, c.wallpaper, "wallpaper", ...item.tags]
          .join(" ")
          .toLowerCase();
        return (
          terms.every((term) => text.includes(term)) &&
          (!tag || item.tags.includes(tag)) &&
          (only !== "1" || saved.includes(item.series + "-" + item.code + "-" + item.variant))
        );
      });
  const clothing =
    category === "wallpapers" ? [] : apparel.filter((item) => matchesApparel(item, terms));
  // On the featured shelf, lead with available products before the sold-out collection.
  if (order === "old") wallpapers.reverse();
  const featured = new Map<string, Product>();
  if (!order && !category && !q) {
    for (const item of wallpapers) {
      if (!featured.has(item.code)) featured.set(item.code, item);
      if (featured.size === 4) break;
    }
  }
  const remaining = wallpapers.filter((item) => featured.get(item.code) !== item);
  const results =
    order === "old"
      ? [...clothing, ...wallpapers]
      : featured.size
        ? [...featured.values(), ...clothing, ...remaining]
        : [...wallpapers, ...clothing];
  const pages = Math.max(1, Math.ceil(results.length / 24)),
    current = Math.min(pages, Math.max(1, parseInt(page) || 1));
  function url(change: Record<string, string>) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({
      category: filters.category,
      q,
      tag,
      order,
      saved: only,
      ...change,
    }))
      if (v) params.set(k, v);
    return "/shop" + (params.size ? "?" + params : "");
  }
  const choices = [
    { label: filters.category === "wallpapers" ? t.all : c.all, value: "" },
    ...tags.map((value) => ({ label: value, value })),
  ];
  const select = "min-w-0 rounded-lg border border-slate-300 bg-slate-50 px-2 py-2 text-sm";
  return (
    <div className="min-h-screen bg-white text-slate-950">
      <ShopBar query={q} />
      <nav aria-label={c.all} className="border-b border-slate-200">
        <div className="mx-auto flex max-w-[1440px] items-stretch gap-3 overflow-x-auto px-3 text-xs font-semibold sm:gap-8 sm:text-sm md:px-7">
          {(
            [
              ["", c.all],
              ["wallpapers", c.wallpaper],
              ["apparel", c.apparel],
            ] as const
          ).map(([key, label]) => (
            <Link
              key={key}
              prefetch={false}
              href={key ? "/shop?category=" + key : "/shop"}
              aria-current={category === key && only !== "1" ? "page" : undefined}
              className="flex items-center gap-1 whitespace-nowrap border-b-[3px] border-transparent py-3 text-slate-600 hover:text-black aria-[current]:border-amber-400 aria-[current]:text-slate-950"
            >
              {key === "apparel" && (
                <Image
                  alt=""
                  width={30}
                  height={30}
                  className="size-7"
                  loading="eager"
                  src="/shop/apparel/ls-0222-0.webp"
                />
              )}
              {label}
              {key === "wallpapers" && <span className="font-normal text-slate-600">$1</span>}
            </Link>
          ))}
        </div>
      </nav>
      {clothingOnly ? (
        <p className="mx-auto max-w-[1440px] px-3 pt-4 text-sm text-slate-600 md:px-7">
          {c.archive}
        </p>
      ) : (
        <div className="border-b border-slate-200 bg-slate-50 shadow-sm">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-xs sm:text-sm md:px-7">
            <b>
              {c.wallpaper} US$1 · {t.once}
            </b>
            <span>{t.guest}</span>
            <span className="inline-flex items-center gap-1">
              <FiLock />
              {t.secure}
            </span>
            <a className="ml-auto text-sky-800 hover:underline" href="#how">
              {t.how}
            </a>
          </div>
        </div>
      )}
      <div className="mx-auto max-w-[1440px] px-3 py-5 md:px-7 md:py-7">
        <div className="flex items-start gap-6">
          {!clothingOnly && (
            <aside className="hidden max-h-[76vh] overflow-y-auto w-48 shrink-0 border-r border-slate-200 pr-4 lg:block">
              <h2 className="mb-3 font-bold">{t.filter}</h2>
              {choices.map(({ label, value }) => (
                <Link
                  key={value}
                  href={url({ tag: value })}
                  prefetch={false}
                  aria-current={tag === value ? "true" : undefined}
                  className="block rounded-md px-3 py-2 text-sm hover:underline aria-[current]:bg-slate-100 aria-[current]:font-bold"
                >
                  {label}
                </Link>
              ))}
            </aside>
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h1 className="w-full text-lg font-bold sm:w-auto sm:text-2xl">
                {only === "1"
                  ? t.saved
                  : clothingOnly
                    ? c.apparel
                    : tag || (category ? t.all : c.all)}{" "}
                {q && "“" + q + "”"}{" "}
                <span className="text-base font-normal text-slate-600">({results.length})</span>
              </h1>
              {!clothingOnly && (
                <>
                  <select
                    aria-label={t.filter}
                    className={select + " flex-1 lg:hidden"}
                    value={tag}
                    onChange={(e) => router.push(url({ tag: e.target.value }))}
                  >
                    {choices.map(({ label, value }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    className={select + " ml-auto"}
                    aria-label={t.sort}
                    value={order}
                    onChange={(e) => router.push(url({ order: e.target.value }))}
                  >
                    <option value="">{c.featured}</option>
                    <option value="new">{t.newest}</option>
                    <option value="old">{t.oldest}</option>
                  </select>
                </>
              )}
            </div>
            {only === "1" && <p className="mb-3 text-sm">{t.local}</p>}
            {!results.length && (
              <div className="py-16 text-center">
                {t.empty}{" "}
                <Link className="text-sky-800 underline" href="/shop">
                  {t.reset}
                </Link>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {results
                .slice((current - 1) * 24, current * 24)
                .map((item) =>
                  "storesId" in item ? (
                    <ApparelCard key={item.id} item={item} />
                  ) : (
                    <ProductCard key={item.code + "-" + item.variant} item={item} />
                  ),
                )}
            </div>
            {pages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-5">
                {current > 1 && (
                  <Link className={select} href={url({ page: String(current - 1) })}>
                    {t.prev}
                  </Link>
                )}
                {current} / {pages}
                {current < pages && (
                  <Link className={select} href={url({ page: String(current + 1) })}>
                    {t.next}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
        {!clothingOnly && (
          <div id="how">
            <HowTo />
          </div>
        )}
      </div>
    </div>
  );
}
