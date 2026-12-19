import { sendEvent } from "./interaction-events";

function product(id: string) {
  const premium = id === "premium";
  const price = premium ? 3 : 1;
  return {
    item_id: id,
    currency: "USD",
    value: price,
    items: [{ item_id: id, item_name: premium ? "WHATIF Premium" : "WHATIF Wallpaper", price, quantity: 1 }],
  };
}

// Only correlate an observed handoff and return within the same tab.
// No Stripe session IDs, URLs, user IDs or guest download tokens.
export function beginCheckout(id: string) {
  try {
    sessionStorage.setItem("whatif.checkout." + id, JSON.stringify({
      at: Date.now(), transaction: crypto.randomUUID(),
    }));
  } catch { /* Storage may be disabled. */ }
  sendEvent("begin_checkout", product(id));
}

export function finishCheckout(id: string, outcome: "paid" | "cancel" | "unconfirmed") {
  try {
    const key = "whatif.checkout." + id;
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    const pending = JSON.parse(raw);
    const { at, transaction } = pending;
    if (Date.now() - at > 86400000 || !/^[a-f0-9-]{36}$/.test(transaction)) return;
    if (outcome === "paid") {
      sessionStorage.removeItem(key);
      sendEvent("purchase", { ...product(id), transaction_id: transaction });
      return;
    }
    // A customer can navigate back to the same session and complete it.
    if (pending[outcome]) return;
    sessionStorage.setItem(key, JSON.stringify({ ...pending, [outcome]: true }));
    sendEvent(outcome === "cancel" ? "checkout_cancel" : "checkout_unconfirmed", product(id));
  } catch { /* Analytics must not block downloads. */ }
}
