// Use only predefined labels and public catalog IDs. No design text, email or URLs.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
export const optOutKey = "whatif.analytics.exclude";
export function publicVisit(host: string, automated: boolean, excluded: boolean) {
  return host === "whatif-ep.xyz" && !automated && !excluded;
}

export function excludedHere() {
  try {
    return localStorage.getItem(optOutKey) === "1";
  } catch {
    return false;
  }
}

type AnalyticsWindow = Window & { gtag?: (...args: unknown[]) => void; whatifQueue?: unknown[][] };
export function trackingAllowed() {
  return Boolean(
    GA_ID &&
      process.env.NODE_ENV === "production" &&
      publicVisit(location.hostname, navigator.webdriver, excludedHere()),
  );
}
export function sendEvent(name: string, fields: Record<string, unknown> = {}) {
  try {
    const w = window as AnalyticsWindow;
    // The local Playwright harness injects a recorder. GA itself never loads here.
    const recorder =
      navigator.webdriver && ["localhost", "127.0.0.1"].includes(location.hostname) && w.gtag;
    if (excludedHere() || (!trackingAllowed() && !recorder)) return;
    if (!recorder && GA_ID && Reflect.get(window, "ga-disable-" + GA_ID)) return;
    const payload = {
      ...fields,
      page_location: location.origin + location.pathname.replace(/^\/edit\/[^/]+$/, "/edit"),
    };
    if (w.gtag) w.gtag("event", name, payload);
    else (w.whatifQueue ??= []).push(["event", name, payload]);
  } catch {
    /* Analytics must not interrupt navigation, exports or payment. */
  }
}
const pendingKey = "whatif.pendingLogin";
export function loginAttempt(method: "google" | "google_one_tap" | "email" | "legacy") {
  sendEvent("login_start", { method });
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify({ method, at: Date.now() }));
  } catch {}
}
export function finishLogin(success: boolean) {
  try {
    const value = sessionStorage.getItem(pendingKey);
    if (!value) return;
    sessionStorage.removeItem(pendingKey);
    const { method, at } = JSON.parse(value);
    if (["google", "google_one_tap", "email", "legacy"].includes(method) && Date.now() - at < 1800000)
      sendEvent(success ? "login" : "login_error", { method });
  } catch {}
}
