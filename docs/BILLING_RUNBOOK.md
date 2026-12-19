# Billing runbook

> 本書は **現行構成の運用手順**（日々の運用・障害対応）である。
> 構成そのものを変えていく計画は [BILLING_REBUILD_PLAN.md](./BILLING_REBUILD_PLAN.md) が正本。
> 各フェーズ完了時に本書も追随して更新すること。

## Source of truth

- Stripe is authoritative for Stripe subscriptions. Preserve manual legacy Instagram entitlements and admin feature access.
- WHATIF Premium is $3/month. Wallpaper packs are $1 per design. Guest checkout uses a scoped download token. Never include tokens or checkout URLs in analytics or logs. See [verification checklist](UX_BILLING_FIX_LIST.md).
- `public.profiles` is a projection used by the app for access checks.
- `public.wallpaper_purchases` is the one-time-payment ledger and entitlement
  source. One Stripe Checkout Session must retain one row.
- All new Checkout, Portal, confirmation, and webhook code lives in this Next.js
  repository. Do not add new billing logic to the legacy `imagine` Edge
  Functions.

## Required server environment

All Stripe values must belong to the same Stripe account and the same mode.

```text
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
STRIPE_SUBSCRIPTION_PRICE_ID
STRIPE_WALLPAPER_PRICE_ID
```

Never select a price, target user, Stripe mode, or Portal customer from an
untrusted browser request.

## Webhook destination

The canonical endpoint is:

```text
https://whatif-ep.xyz/api/stripe/webhook
```

It must receive:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `charge.refunded`

The endpoint must use the matching signing secret. A financial state transition
is acknowledged with 2xx only after its database update succeeds. Delivery is
at-least-once: purchase inserts, state reconciliation, and email delivery must
remain idempotent.

Do not replay an old subscription event by itself to repair membership. Use the
confirmation endpoint or a reconciliation task, both of which load the
customer's current subscriptions from Stripe before updating the profile.

## Deployment order

1. Run tests, TypeScript, lint, and a production build.
2. Apply pending billing migrations.
3. Verify production environment variable names, account, mode, price objects,
   and webhook signing secret.
4. Deploy this application.
5. Add the subscription and refund event types to the canonical destination.
6. Run a real-mode low-value smoke test: subscribe, confirm Premium, schedule
   cancellation, verify `canceling`, cancel immediately, verify `canceled` and
   free access.
7. Run a wallpaper purchase and full refund; verify paid access then revocation.
8. Disable the legacy Supabase billing endpoints only after the new flow passes.

## Incident checks

- Stripe Workbench: failed deliveries, HTTP status/body, pending retries.
- App logs: `Stripe webhook processing failed for <event id>`.
- Supabase: profile tier/status/customer/expires and the purchase ledger row.
- Resend: buyer/admin transactional email status. Requests use deterministic
  idempotency keys so Stripe retries do not duplicate email within Resend's
  idempotency window.

Never ask a buyer to pay again while a paid Checkout Session is unreconciled.

## WHATIF Checkout (P01–P06)

- /legal/terms, /legal/privacy, /legal/security and /legal/specified-commercial-transactions-act are canonical. Refunds use the #refunds anchor. Keep redirects from /imagine/legal and the legacy app host. The shared account's existing business URLs and branding remain untouched.
- Shop and Premium each use a separate payment method configuration in both live and sandbox. See src/lib/whatif-checkout.ts. Never switch the shared Default for a WHATIF rollout. Keep delayed methods disabled pending separate fulfillment tests. Wallet visibility depends on customer and device eligibility. Sandbox has an older monthly price. Verify the selected price before testing.
- Compare [GA4 returns](wallpaper-shop.md) against Stripe. The purchase transaction ID is an independent browser nonce, not a Stripe lookup key. Browser returns can be missed. After rollout, run `node --env-file=.env.local scripts/whatif-checkout-report.mjs 7` for the last seven days in Sandbox. In a trusted live environment with STRIPE_SECRET_KEY already set, omit --env-file. Only Checkout sessions tagged whatif_product by the new code are counted. Open and expired sessions are distinct. A retry can create multiple sessions for one customer. Paid counts exclude renewals and do not subtract refunds.
- Roll back the checkout code to 379bd83 if needed. Keep legal paths available to existing Checkout links. Dedicated configurations have no effect on callers that omit their IDs. The previous Premium product name was WHATIF / IMAGINE Premium.
