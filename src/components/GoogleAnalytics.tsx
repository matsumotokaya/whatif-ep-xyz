"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { GA_ID, trackingAllowed, finishLogin } from "@/lib/interaction-events";

export function GoogleAnalytics() {
  const { user, profile, loading } = useAuth();
  const ready = !loading && (!user || profile?.id === user.id);
  const enabled =
    typeof window !== "undefined" && ready && profile?.role !== "admin" && trackingAllowed();
  useEffect(() => {
    if (loading) return;
    if (GA_ID && process.env.NODE_ENV === "production") {
      Reflect.set(window, "ga-disable-" + GA_ID, !enabled);
      if (ready && !enabled) Reflect.deleteProperty(window, "whatifQueue");
    }
    if (user && ready) finishLogin(true);
  }, [enabled, loading, user, ready]);
  if (!enabled || !GA_ID) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
          gtag('js', new Date());
          const path = location.pathname;
          const privatePath = path.startsWith('/edit/') ? '/edit' : path;
          gtag('config', '${GA_ID}', privatePath !== path || /[?&](token|session_id|code)=/.test(location.search)
            ? {page_location: location.origin + privatePath} : {});
          for (const args of window.whatifQueue || []) gtag(...args);
          delete window.whatifQueue;
        `}
      </Script>
    </>
  );
}
