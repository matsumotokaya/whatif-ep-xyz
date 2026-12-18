"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import {
  allowPrompt,
  clientId,
  createNonce,
  promptKey,
  scriptUrl,
  suppressOneTap,
} from "@/lib/google-one-tap";
import { finishLogin, loginAttempt, sendEvent } from "@/lib/interaction-events";

type GoogleId = {
  initialize(options: {
    client_id: string;
    nonce: string;
    auto_select: false;
    cancel_on_tap_outside: true;
    callback: (response: { credential: string }) => void;
  }): void;
  prompt(): void;
  cancel(): void;
};

function permitted() {
  try {
    return !sessionStorage.getItem(promptKey) && window.self === window.top;
  } catch {
    return false;
  }
}

const closeLabel = { ja: "閉じる", en: "Close", ko: "닫기", "zh-CN": "关闭", "zh-TW": "關閉" };
const retry = {
  ja: "Googleでログインできませんでした。別の方法でログイン",
  en: "Could not sign in with Google. Try another method",
  ko: "Google 로그인에 실패했습니다. 다른 방법으로 로그인",
  "zh-CN": "Google 登录失败。尝试其他登录方式",
  "zh-TW": "Google 登入失敗。嘗試其他登入方式",
};

// Mounted only after the guest session resolves. Never mount on checkout or in the editor.
export function GoogleOneTap({ path, loginHref }: { path: string; loginHref: string }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const router = useRouter();
  const { lang } = useLanguage();
  const eligible = typeof window !== "undefined" && allowPrompt(location.origin, path);
  useEffect(() => {
    if (!eligible || !ready || !permitted()) return;
    const id = (window as Window & { google?: { accounts?: { id?: GoogleId } } }).google?.accounts
      ?.id;
    if (!id) return;
    let active = true;
    let consumed = false;
    let prompted = false;
    async function show(api: GoogleId) {
      const { raw, hashed } = await createNonce();
      if (!active || !permitted() || document.visibilityState !== "visible") return;
      api.initialize({
        client_id: clientId,
        nonce: hashed,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: async ({ credential }) => {
          if (!active || consumed || !credential) return;
          consumed = true;
          loginAttempt("google_one_tap");
          try {
            const { error } = await createClient().auth.signInWithIdToken({
              provider: "google",
              token: credential,
              nonce: raw,
            });
            if (error) throw error;
            router.refresh();
          } catch {
            finishLogin(false);
            if (active) setFailed(true);
          }
        },
      });
      suppressOneTap();
      prompted = true;
      api.prompt();
      sendEvent("one_tap_requested");
    }
    // The SDK can be blocked or unavailable. Keep the ordinary login link intact.
    void show(id).catch(() => {});
    return () => {
      active = false;
      if (prompted && !consumed) id.cancel();
    };
  }, [eligible, ready, router, path]);

  if (!eligible) return null;
  return (
    <>
      {!ready && permitted() && (
        <Script src={scriptUrl} strategy="afterInteractive" onReady={() => setReady(true)} />
      )}
      {failed && (
        <div
          role="alert"
          className="absolute top-full right-3 mt-2 max-w-xs rounded-lg border border-border bg-background p-3 text-sm shadow-lg"
        >
          <Link href={loginHref} className="underline">
            {retry[lang]}
          </Link>
          <button
            type="button"
            className="ml-2 size-8"
            aria-label={closeLabel[lang]}
            onClick={() => setFailed(false)}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
