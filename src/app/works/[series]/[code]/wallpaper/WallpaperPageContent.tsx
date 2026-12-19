"use client";

import { ShopBar, HowTo, ProductCard, Save, type Product } from "@/app/shop/Shop";
import { shopCopy } from "@/components/shopCopy";
import { finishCheckout } from "@/lib/checkout-events";
import { CheckoutPolicies } from "@/components/CheckoutPolicies";
import { shopEvent } from "@/components/shopEvents";
import { useEffect, useRef } from "react";
import { FiLock } from "react-icons/fi";
import { offers } from "@/components/wallpaperOffer";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import type { WallpaperOutput } from "@/lib/wallpaper";
import BuyWallpaperButton from "./BuyWallpaperButton";
import WallpaperDownloadButton from "./WallpaperDownloadButton";
import { WALLPAPER_COPY, type WallpaperCopy } from "./copy";

// Minimal pack shape needed by the presentation layer (kept serializable so it
// can be passed from the server page as props).
interface WallpaperPackProps {
  cover: WallpaperOutput | null;
  wallpapers: WallpaperOutput[];
  wallpaperCount: number;
}

interface WallpaperPageContentProps {
  related: Product[];
  pack: WallpaperPackProps;
  workTitle: string;
  workDisplayCode: string;
  series: string;
  code: string;
  variantNumber: number;
  entitled: boolean;
  hasPurchased: boolean;
  isPremium: boolean;
  isLoggedIn: boolean;
  // True when access comes from a guest download token (emailed link /
  // post-checkout redirect) rather than a signed-in purchase.
  tokenEntitled: boolean;
  justPurchased: boolean;
  downloadUrl: string;
  imaginePlansUrl: string;
  loginUrl: string;
  variantQuery: string;
}

interface SizeGroup {
  key: "mobile" | "desktop";
  label: string;
  preview: WallpaperOutput | null;
  aspect: string;
  frameClass: string;
  specs: { tier: string; resolution: string }[];
}

function buildSizeGroups(wallpapers: WallpaperOutput[], copy: WallpaperCopy): SizeGroup[] {
  const groups: SizeGroup[] = [];
  for (const key of ["mobile", "desktop"] as const) {
    const mobile = key === "mobile";
    const files = wallpapers.filter((file) => file.role.startsWith(mobile ? "mobile_" : "pc_"));
    if (!files.length) continue;
    groups.push({
      key,
      label: copy.spec[key],
      preview: files[0],
      aspect: mobile ? "9 / 16" : "16 / 9",
      frameClass: mobile ? "mx-auto w-[150px] sm:w-[170px]" : "w-full max-w-md",
      specs: files.map((file) => ({
        tier: file.role.endsWith("_qhd") ? "QHD / 2K" : "FULL HD",
        resolution: file.width && file.height ? `${file.width} × ${file.height}` : "",
      })),
    });
  }
  return groups;
}

// Repeating diagonal watermark drawn over preview images so the source art is
// not redistributable straight from the sales page.
function SizePreview({ group, sample }: { group: SizeGroup; sample: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border-[6px] border-slate-800 bg-slate-800 shadow-md ${group.frameClass}`}
    >
      <div className="relative w-full" style={{ aspectRatio: group.aspect }}>
        {group.preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={group.preview.publicUrl}
              alt={`${group.label} preview`}
              className="h-full w-full object-cover"
              loading="lazy"
              draggable={false}
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface text-[10px] uppercase tracking-[0.3em] text-muted">
            {group.label}
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/90 backdrop-blur-sm">
          {sample}
        </span>
      </div>
    </div>
  );
}

function SizeCard({ group, sample }: { group: SizeGroup; sample: string }) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface/30 p-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex w-full justify-center sm:w-auto sm:shrink-0">
        <SizePreview group={group} sample={sample} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{group.label}</p>
        <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-muted">
          {group.key === "mobile" ? "9 : 16" : "16 : 9"}
        </p>
        <ul className="mt-4 space-y-2">
          {group.specs.map((item) => (
            <li
              key={item.tier}
              className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-foreground/70" />
                {item.tier}
              </span>
              <span className="font-mono text-[11px] text-muted">{item.resolution}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function WallpaperPageContent({
  related,
  pack,
  workTitle,
  workDisplayCode,
  series,
  code,
  variantNumber,
  entitled,
  hasPurchased,
  isPremium,
  isLoggedIn,
  tokenEntitled,
  justPurchased,
  downloadUrl,
  imaginePlansUrl,
  loginUrl,
  variantQuery,
}: WallpaperPageContentProps) {
  const { lang } = useLanguage();
  const copy = WALLPAPER_COPY[lang];
  const t = shopCopy[lang];
  const id = series + "-" + code + "-" + variantNumber;
  const viewed = useRef("");
  useEffect(() => {
    if (!entitled && viewed.current !== id) {
      viewed.current = id;
      shopEvent("view_item", series, code, variantNumber);
    }
  }, [series, code, variantNumber, entitled, id]);
  useEffect(() => {
    if (justPurchased) finishCheckout(id, hasPurchased ? "paid" : "unconfirmed");
    else if (new URLSearchParams(location.search).get("checkout") === "cancel")
      finishCheckout(id, "cancel");
  }, [justPurchased, hasPurchased, id]);
  const offer = offers[lang];
  const sizeGroups = buildSizeGroups(pack.wallpapers, copy);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white text-slate-950">
      <ShopBar />
      <div className="mx-auto w-full max-w-6xl px-4 pt-2 pb-28 sm:px-6 sm:pt-5">
        <div className="flex items-center justify-between text-sm text-sky-800">
          <Link href="/shop?category=wallpapers" className="hover:underline">
            ‹ {t.all}
          </Link>
          <Link
            href={`/works/${series}/${code}${variantQuery}`}
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            {copy.back}
          </Link>
        </div>

        <section className="mt-3 grid gap-4 md:grid-cols-2 md:items-start md:gap-10">
          <div className="mx-auto w-full max-w-[min(32svh,320px)] overflow-hidden rounded-xl border border-border bg-surface md:max-w-none">
            {pack.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pack.cover.publicUrl}
                alt={workTitle}
                className="aspect-square w-full object-contain"
              />
            ) : (
              <SizePreview group={sizeGroups[0]} sample={copy.sample} />
            )}
          </div>
          <div className="min-w-0 md:rounded-xl md:border md:border-slate-300 md:p-7 md:shadow-sm">
            <div className="float-right">
              <Save id={id} />
            </div>
            <p className="text-xs font-semibold tracking-widest text-muted">
              {copy.eyebrow} · #{workDisplayCode} / {variantNumber}
            </p>
            <h1 className="mt-1 text-xl font-bold leading-tight sm:text-2xl">{workTitle}</h1>
            <p className="mt-2 text-sm">{offer.summary(pack.wallpaperCount)}</p>
            <p className="mt-1 text-xs text-muted">
              {sizeGroups.map((group) => group.label).join(" + ")}
            </p>
            {entitled ? (
              <div className="mt-4 text-center">
                {justPurchased ? (
                  <p className="mb-4 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground">
                    {copy.purchaseThanks}
                  </p>
                ) : null}
                {hasPurchased && !isPremium ? (
                  <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                    {copy.purchasedBadge}
                  </span>
                ) : null}
                <WallpaperDownloadButton
                  itemId={id}
                  access={isPremium ? "premium" : "purchase"}
                  downloadUrl={downloadUrl}
                  fallbackFilename={`whatif-${code}-${variantNumber}-pack.zip`}
                  idleNote={
                    hasPurchased && !isPremium ? copy.purchasedNote : copy.downloadReadyNote
                  }
                  copy={copy}
                />
                {tokenEntitled ? (
                  <p className="mt-3 text-xs text-muted">{copy.guestDownloadNote}</p>
                ) : null}
              </div>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-2 border-t border-border pt-2">
                  <strong className="text-3xl">{copy.oneTimePrice}</strong>
                  <span className="text-sm">USD · {copy.oneTimePriceUnit}</span>
                </div>
                <div className="mt-3">
                  <BuyWallpaperButton
                    key={downloadUrl}
                    series={series}
                    code={code}
                    variant={variantNumber}
                  />
                  {!isLoggedIn && (
                    <p className="mt-2 text-center text-xs leading-relaxed text-foreground/80">
                      {copy.guestCheckoutNote}
                    </p>
                  )}
                </div>
                <p className="mt-3 flex items-center justify-center gap-1 text-sm text-slate-700">
                  <FiLock />
                  {t.secure}
                </p>
                <CheckoutPolicies />
                {!isLoggedIn && (
                  <p className="mt-3 text-center text-xs text-muted">
                    {copy.alreadyMember}{" "}
                    <Link href={loginUrl} className="underline">
                      {copy.login}
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
        </section>

        <HowTo />

        {/* Lineup ------------------------------------------------------------ */}
        <section className="mt-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold sm:text-2xl">{copy.lineupTitle}</h2>
            <span className="font-mono text-xs text-muted">
              {pack.wallpaperCount} {copy.included}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">{copy.lineupNote}</p>

          <div className="mt-6 grid gap-5">
            {sizeGroups.map((group) => (
              <SizeCard key={group.key} group={group} sample={copy.sample} />
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{t.related}</h2>
              <Link href="/shop?category=wallpapers" className="text-sm text-sky-800">
                {t.all} ›
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.code} item={item} />
              ))}
            </div>
          </section>
        )}
        {!entitled && (
          <section className="mt-8">
            <div className="flex flex-col rounded-2xl border border-border bg-surface/40 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                {copy.subEyebrow}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">{copy.subPrice}</span>
                <span className="text-sm text-muted">{copy.subPriceUnit}</span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80">
                {copy.subDesc}
              </p>
              <div className="mt-5">
                <Link
                  href={imaginePlansUrl}
                  className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
                >
                  {copy.premiumCta}
                </Link>
              </div>
            </div>
          </section>
        )}
        {/* About ------------------------------------------------------------- */}
        <section className="mt-12 rounded-2xl border border-border bg-surface/30 p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-muted">
            {copy.about.eyebrow}
          </p>
          <p className="mt-3 text-base font-medium text-foreground">{copy.about.lead}</p>
          <div className="mt-4 max-w-2xl space-y-3 text-sm leading-relaxed text-foreground/80">
            {copy.about.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <p className="mt-6 border-t border-border/60 pt-4 text-sm leading-relaxed text-foreground/70">
            {copy.about.stat}
          </p>
        </section>
      </div>
    </div>
  );
}
