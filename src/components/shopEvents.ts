import { sendEvent } from "@/lib/interaction-events";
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
  sendEvent(name, {
    currency: "USD", value: 1, item_id: id,
    items: [{ item_id: id, item_name: "WHATIF Wallpaper", price: 1, quantity: 1 }],
    ...(reason ? { error_type: reason } : {}),
  });
}
