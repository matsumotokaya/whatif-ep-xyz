"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PremiumCrown } from "@/components/PremiumCrown";
import {
  sharedChromeCopy,
  sharedNavCopy,
  sharedNavItems,
  sharedSocialLinks,
} from "@/components/header/shared";
import { SocialIcon } from "@/components/SocialIcons";
import { GoogleOneTap } from "./GoogleOneTap";
import { loginBenefits } from "./loginBenefits";
import { ImagineGuideBanner } from "@/components/ImagineGuideBanner";

function UserMenu() {
  const { user, profile, signOut } = useAuth();
  const { lang } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  };

  const displayName =
    profile?.full_name || user?.email?.split("@")[0] || "User";
  const avatarUrl = profile?.avatar_url;
  const initial = displayName.charAt(0).toUpperCase();
  const isPremium = profile?.subscription_tier === "premium";
  const isAdmin = profile?.role === "admin";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="btn-press flex items-center gap-2 rounded-full focus:outline-none"
        aria-label="Account menu"
        aria-expanded={open}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={displayName}
            className="h-8 w-8 rounded-full border border-border object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">
            {initial}
          </span>
        )}
        <span className="hidden text-sm text-foreground sm:block">
          {displayName}
        </span>
        {isPremium && (
          <PremiumCrown
            className="h-4 w-4 shrink-0 text-amber-400"
            aria-label="Premium"
          />
        )}
        <svg
          className={`h-3 w-3 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="dropdown-enter absolute left-0 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-xs text-muted">{user?.email}</p>
            {isPremium && (
              <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-500">
                <PremiumCrown className="h-3 w-3" />
                Premium
              </span>
            )}
          </div>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="block w-full px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
          >
            {sharedChromeCopy[lang].account}
          </Link>
          {isAdmin && (
            <>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].adminDashboard}
              </Link>
              <Link
                href="/admin/content-factory"
                onClick={() => setOpen(false)}
                className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].contentFactory}
              </Link>
              <Link
                href="/admin/video-factory"
                onClick={() => setOpen(false)}
                className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].videoFactory}
              </Link>
              <Link
                href="/lab"
                onClick={() => setOpen(false)}
                className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].lab}
              </Link>
              <Link
                href="/episodes/new"
                onClick={() => setOpen(false)}
                className="block w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].addEpisode}
              </Link>
            </>
          )}
          <button
            onClick={handleSignOut}
            className="w-full border-t border-border px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-hover"
          >
            {sharedChromeCopy[lang].logout}
          </button>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, loading } = useAuth();
  const { lang } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);

  const loginHref =
    pathname && pathname.startsWith("/") && !pathname.startsWith("//")
      ? `/auth/login?next=${encodeURIComponent(pathname)}`
      : "/auth/login";

  const closeMenu = useCallback(() => {
    setMenuClosing(true);
    setTimeout(() => {
      setMenuOpen(false);
      setMenuClosing(false);
    }, 180);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className={`fixed top-0 z-50 w-full transition-colors ${isHome ? "" : "border-b border-border bg-background"}`}>
      <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-4">
        {!loading && !user && !menuOpen && (
          <GoogleOneTap key={pathname} path={pathname} loginHref={loginHref} />
        )}
        {/* Left: user menu or login */}
        <div className="flex items-center">
          {!loading &&
            (user ? (
              <UserMenu />
            ) : (
              <Link
                href={loginHref}
                className="btn-press rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
              >
                {sharedChromeCopy[lang].login}
                {pathname.startsWith("/works/") && !pathname.endsWith("/wallpaper") && (
                  <span className="hidden lg:inline text-muted"> · {loginBenefits[lang].short}</span>
                )}
              </Link>
            ))}
        </div>

        {/* Center: logo */}
        <Link href="/" className="group justify-self-center">
          <span className="text-lg font-bold tracking-[0.2em] text-foreground transition-opacity group-hover:opacity-60">
            WHATIF
          </span>
        </Link>

        {/* Right: language switcher + hamburger with morphing animation */}
        <div className="flex items-center justify-end gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            className={`btn-press relative flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-surface-hover ${isHome ? "bg-background" : ""}`}
          >
            <span className="flex h-4 w-5 flex-col items-center justify-center">
              <span
                className={`block h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen
                    ? "translate-y-[3px] rotate-45"
                    : "translate-y-[-3px]"
                }`}
              />
              <span
                className={`block h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen ? "scale-x-0 opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen
                    ? "-translate-y-[3px] -rotate-45"
                    : "translate-y-[3px]"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Full-screen menu overlay via portal */}
      {menuOpen &&
        createPortal(
          <div
            className={`fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-background ${
              menuClosing ? "menu-overlay-exit" : "menu-overlay-enter"
            }`}
          >
            <div className="mx-auto flex min-h-full max-w-5xl flex-col px-6 py-8">
              {/* Top bar */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.4em] text-muted">
                  {sharedChromeCopy[lang].menu}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={closeMenu}
                    className="btn-press flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-surface-hover"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {!user && !loading && (
                <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border px-4 py-3">
                  <p className="min-w-48 flex-1 text-sm leading-relaxed">{loginBenefits[lang].member}</p>
                  <Link href={loginHref} onClick={closeMenu} className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background">
                    {sharedChromeCopy[lang].login}
                  </Link>
                </div>
              )}
              {/* Nav items with staggered slide-in */}
              <nav className="mt-12 flex flex-col">
                {sharedNavItems.filter((item) => !item.legacy).map((item, i) => {
                  const copy = sharedNavCopy[lang][item.key];
                  const isActive = !item.external && pathname?.startsWith(item.activePrefix ?? item.href);
                  const delay = `${80 + i * 60}ms`;

                  if (item.external) {
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMenu}
                        className="menu-item-slide group flex items-center justify-between rounded-xl px-4 py-4 text-foreground transition-colors hover:bg-surface-hover"
                        style={{ animationDelay: delay }}
                      >
                        <div className="flex max-w-3xl flex-col gap-1.5">
                          <span className="text-2xl font-bold tracking-tight sm:text-3xl">
                            {copy.label}
                          </span>
                          <span className="text-sm leading-relaxed text-muted">
                            {copy.description}
                          </span>
                        </div>
                        <svg
                          className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                          />
                        </svg>
                      </a>
                    );
                  }
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className={`menu-item-slide group flex items-center justify-between rounded-xl px-4 py-4 transition-colors hover:bg-surface-hover ${
                        isActive ? "text-foreground" : "text-foreground"
                      }`}
                      style={{ animationDelay: delay }}
                    >
                      <div className="flex max-w-3xl flex-col gap-1.5">
                        <span className="text-2xl font-bold tracking-tight sm:text-3xl">
                          {copy.label}
                        </span>
                        <span className="text-sm leading-relaxed text-muted">
                          {copy.description}
                        </span>
                      </div>
                      <svg
                        className="h-5 w-5 text-muted opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </Link>
                  );
                })}
              </nav>

              {/* IMAGINE guide video: opens full screen */}
              <div className="mt-6 px-4">
                <ImagineGuideBanner lang={lang} className="max-w-md" />
              </div>

              {/* Legacy services: small and grey, below the main items. */}
              <div className="mt-6 flex flex-col gap-1 px-4">
                {sharedNavItems.filter((item) => item.legacy).map((item) => {
                  const copy = sharedNavCopy[lang][item.key];
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-1 text-muted/70 transition-colors hover:text-muted"
                    >
                      <span className="text-xs font-semibold tracking-[0.15em]">{copy.label}</span>
                      <span className="text-xs">{copy.description}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Bottom: social links */}
              <div className="mt-auto pt-8">
                <div className="border-t border-border pt-6 flex items-center justify-end">
                  <div className="flex items-center gap-4">
                    {sharedSocialLinks.map((social) => (
                      <a
                        key={social.href}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="text-muted transition-colors hover:text-foreground"
                      >
                        <SocialIcon name={social.icon} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
