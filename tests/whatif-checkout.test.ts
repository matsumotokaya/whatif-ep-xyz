import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST as subscribe } from "@/app/api/subscription/checkout/route";
import { POST } from "@/app/api/works/[series]/[code]/wallpaper/checkout/route";

beforeEach(() => { vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_example"); });
afterEach(() => { vi.unstubAllEnvs(); });

const create = vi.hoisted(() => vi.fn());
vi.mock("@/lib/stripe", () => ({
  getStripe: () => ({ checkout: { sessions: { create } } }),
  getSubscriptionPriceId: () => "price_premium",
}));
vi.mock("@/lib/account/membership", () => ({
  getAccountData: async () => ({
    user: { id: "test-user" },
    profile: { subscription_tier: "free" },
  }),
}));
vi.mock("@/lib/club/access", () => ({ getClubAccess: async () => ({ user: null }) }));
vi.mock("@/lib/wallpaper", () => ({
  getPublishedWallpaperPack: async () => ({ projectId: "test-pack" }),
}));
vi.mock("@/lib/wallpaper-purchases", () => ({ hasPurchasedWallpaper: vi.fn() }));

test("wallpaper checkout uses a session-specific WHATIF header", async () => {
  vi.stubEnv("STRIPE_WALLPAPER_PRICE_ID", "price_test");
  try {
    create.mockResolvedValueOnce({ url: "https://example.com/checkout" });
    const response = await POST(
      new NextRequest("https://example.com/api/works/episode/0474/wallpaper/checkout", {
        method: "POST",
        body: JSON.stringify({ variant: 2 }),
      }),
      { params: Promise.resolve({ series: "episode", code: "0474" }) },
    );
    expect(response.status).toBe(200);
    expect(create.mock.lastCall?.[0]).toMatchObject({
      branding_settings: { display_name: "WHATIF" },
      mode: "payment",
      cancel_url: expect.stringContaining("variant=2&checkout=cancel"),
      payment_method_configuration: "pmc_1UoCOdLhSi3I8k5l9JdEBTwz",
      line_items: [{ price: "price_test", quantity: 1 }],
      metadata: { variant_number: "2" },
    });
  } finally {
    vi.unstubAllEnvs();
  }
});

test("Premium checkout shares the WHATIF header and keeps subscription billing", async () => {
  create.mockResolvedValueOnce({ url: "https://example.com/checkout" });
  const response = await subscribe(
    new NextRequest("https://example.com/api/subscription/checkout", { method: "POST" }),
  );
  expect(response.status).toBe(200);
  expect(create.mock.lastCall?.[0]).toMatchObject({
    mode: "subscription",
    cancel_url: expect.stringContaining("checkout=cancel"),
    payment_method_configuration: "pmc_1UoCOeLhSi3I8k5ltse5TKu5",
    branding_settings: { display_name: "WHATIF" },
    line_items: [{ price: "price_premium", quantity: 1 }],
    subscription_data: { metadata: { user_id: "test-user" } },
  });
});
