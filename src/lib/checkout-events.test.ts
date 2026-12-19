import { afterEach, expect, it, vi } from "vitest";
import { beginCheckout, finishCheckout } from "./checkout-events";
import { sendEvent } from "./interaction-events";

vi.mock("./interaction-events", () => ({ sendEvent: vi.fn() }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it.each([["premium", 3], ["episode-0474-2", 1]] as const)("deduplicates %s returns and ignores direct visits", (id, value) => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: store.get.bind(store), setItem: store.set.bind(store), removeItem: store.delete.bind(store),
  });
  finishCheckout(id, "paid");
  beginCheckout(id);
  finishCheckout("another", "cancel");
  finishCheckout(id, "cancel");
  finishCheckout(id, "cancel");
  finishCheckout(id, "unconfirmed");
  finishCheckout(id, "paid");
  finishCheckout(id, "paid");
  expect(vi.mocked(sendEvent).mock.calls.map(([event]) => event)).toEqual([
    "begin_checkout", "checkout_cancel", "checkout_unconfirmed", "purchase",
  ]);
  expect(sendEvent).toHaveBeenLastCalledWith("purchase", expect.objectContaining({
    currency: "USD", value, item_id: id, transaction_id: expect.stringMatching(/^[a-f0-9-]{36}$/),
  }));
});
