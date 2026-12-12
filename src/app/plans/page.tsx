import type { Metadata } from "next";
import { Suspense } from "react";
import PlansPageClient from "./PlansPageClient";

export const metadata: Metadata = {
  title: "Plans & Pricing — Free Account and Premium Membership",
  description:
    "Compare WHATIF plans: a free account saves favourites and designs, and Premium adds unlimited wallpaper downloads and premium IMAGINE assets.",
  alternates: { canonical: "/plans" },
};

// /plans (was IMAGINE's /upgrade) -> Free vs. Premium comparison + premium
// checkout via the authenticated Next.js subscription Checkout route.
// /upgrade redirects here (see next.config.ts).
export default function PlansPage() {
  return (
    <Suspense fallback={null}>
      <PlansPageClient />
    </Suspense>
  );
}
