import type Stripe from "stripe";

// Non-secret IDs scoped to the two WHATIF Stripe accounts. Never inherit
// the account Default, even in tests. Keep delayed payment methods disabled.
const settings = {
  live: {
    shop: "pmc_1UoCNcQ2eK2Q8eWbzhcwMPF8",
    premium: "pmc_1UoCNvQ2eK2Q8eWbeIyGHXAE",
  },
  test: {
    shop: "pmc_1UoCOdLhSi3I8k5l9JdEBTwz",
    premium: "pmc_1UoCOeLhSi3I8k5ltse5TKu5",
  },
};

export function whatifCheckout(product: "shop" | "premium", key = process.env.STRIPE_SECRET_KEY) {
  const mode = key?.match(/^(?:sk|rk)_(live|test)_/)?.[1];
  if (mode !== "test" && mode !== "live") throw new Error("Unknown Stripe environment");
  return {
    payment_method_configuration: settings[mode][product],
    branding_settings: { display_name: "WHATIF" },
    custom_text: {
      submit: {
        message: "[WHATIF · Terms](https://whatif-ep.xyz/legal/terms) · [Sales & refunds](https://whatif-ep.xyz/legal/specified-commercial-transactions-act#refunds) · [Support](https://whatif-ep.xyz/imagine/contact)",
      },
    },
  } satisfies Stripe.Checkout.SessionCreateParams;
}
