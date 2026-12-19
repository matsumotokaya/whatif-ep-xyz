// Read-only. Report only our tagged sessions. No personal data, IDs or URLs in output.
import Stripe from "stripe";

async function report() {
  const days = Number(process.argv[2] ?? 7);
  if (!Number.isInteger(days) || days < 1 || days > 90) throw new Error();
  const key = process.env.STRIPE_SECRET_KEY;
  const account = key?.startsWith("sk_live_") ? "acct_1SgTTmQ2eK2Q8eWb" :
    key?.startsWith("sk_test_") ? "acct_1SgTTtLhSi3I8k5l" : null;
  if (!account) throw new Error();
  const stripe = new Stripe(key);
  if ((await stripe.accounts.retrieve()).id !== account) throw new Error();

  const counters = () => ({ created: 0, paid: 0, expired: 0, open: 0, other: 0 });
  const counts = { shop: counters(), premium: counters() };
  const created = { gte: Math.floor(Date.now() / 1000) - days * 86400 };
  for await (const session of stripe.checkout.sessions.list({ created, limit: 100 })) {
    const tag = session.metadata?.whatif_product;
    if (tag !== "shop" && tag !== "premium") continue;
    const row = counts[tag];
    row.created++;
    if (session.payment_status === "paid") row.paid++;
    else if (session.status === "expired") row.expired++;
    else if (session.status === "open") row.open++;
    else row.other++;
  }
  console.log(key.startsWith("sk_live_") ? "Live" : "Sandbox", days, "days");
  console.table(counts);
}

report().catch(() => {
  console.error("Report unavailable. Verify the WHATIF account, read access and days (1–90).");
  process.exitCode = 1;
});
