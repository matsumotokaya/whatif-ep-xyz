type EventName =
  | "select_item"
  | "view_item"
  | "wallpaper_buy_click"
  | "begin_checkout"
  | "wallpaper_checkout_error";
export function shopEvent(
  name: EventName,
  series: string,
  code: string,
  variant: number,
  reason?: string,
) {
  const id = `${series}-${code}-${variant}`;
  try {
    const w = window as Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
    if (!w.gtag && (!process.env.NEXT_PUBLIC_GA_ID || process.env.NODE_ENV !== "production"))
      return;
    const send =
      w.gtag ??
      function () {
        // gtag queues Arguments objects until the analytics script loads.
        // eslint-disable-next-line prefer-rest-params
        (w.dataLayer ??= []).push(arguments);
      };
    send("event", name, {
      currency: "USD",
      value: 1,
      item_id: id,
      items: [{ item_id: id, item_name: "WHATIF Wallpaper", price: 1, quantity: 1 }],
      page_location: location.origin + location.pathname,
      ...(reason ? { error_type: reason } : {}),
    });
  } catch {
    /* Analytics must never block checkout. */
  }
}
