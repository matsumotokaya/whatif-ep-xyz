import { expect, test } from "@playwright/test";

test("guest sees the single purchase before scrolling and keeps the selected design", async ({
  page,
}) => {
  await page.context().clearCookies();
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
  });
  // Never create a real Checkout session.
  await page.route("**/wallpaper/checkout", (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto("/works/episode/0474");
  const offer = page.getByRole("link", { name: /壁紙を購入.*\$1/ });
  await expect(offer).toBeInViewport();
  await expect(page.getByText("無料画像を保存")).toHaveCount(0);
  await offer.click();
  await expect(page).toHaveURL(/\/0474\/wallpaper$/);
  const buy = page.getByRole("button", { name: "$1 で購入する" });
  await expect(buy).toBeInViewport();
  await expect(page.getByText(/アカウント登録は不要/)).toBeInViewport();
  await expect(page.getByRole("heading", { name: "購入とダウンロード" })).toBeVisible();
  await page.getByText("WHATIF PWP について").scrollIntoViewIfNeeded();
  await expect(buy).toBeInViewport();
  const request = page.waitForRequest((req) => req.url().endsWith("/0474/wallpaper/checkout"));
  await buy.click();
  expect((await request).postDataJSON().variant).toBe(1);
  await expect(
    page.getByRole("alert").filter({ hasText: "購入を開始できませんでした" }),
  ).toBeVisible();
  await expect(buy).toBeEnabled();
});

test("shop keeps the saved design and separates checkout clicks, errors and starts", async ({
  page,
}) => {
  await page.route("https://www.googletagmanager.com/**", (route) => route.abort());
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
    Object.defineProperty(window, "gtag", {
      configurable: true,
      value: (kind: string, name: string, data: unknown) => {
        if (kind === "event") sessionStorage.setItem(name, JSON.stringify(data));
      },
    });
  });
  await page.route("**/wallpaper/checkout", (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto("/shop");
  const search = page.getByRole("searchbox");
  await search.fill("#0474");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=%230474/);
  const card = page.getByRole("article").filter({ hasText: "EPISODE 0474 / 2" });
  await card.getByRole("button").click();
  await expect(card.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "お気に入り", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await card.getByRole("link").click();
  await expect(page).toHaveURL(/0474\/wallpaper\?variant=2$/);
  const buy = page.getByRole("button", { name: "$1 で購入する" });
  await buy.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "購入を開始できませんでした" }),
  ).toBeVisible();
  const event = (name: string) => page.evaluate((name) => sessionStorage.getItem(name), name);
  for (const name of [
    "select_item",
    "view_item",
    "wallpaper_buy_click",
    "wallpaper_checkout_error",
  ])
    expect(await event(name), name).toContain("episode-0474-2");
  expect(await event("wallpaper_checkout_error")).toContain("http_503");
  expect(await event("begin_checkout")).toBeNull();
  await page.route("**/wallpaper/checkout", (route) =>
    route.fulfill({ json: { url: "/shop?mock=success" } }),
  );
  const request = page.waitForRequest((req) => req.url().endsWith("wallpaper/checkout"));
  await buy.click();
  expect((await request).postDataJSON().variant).toBe(2);
  await expect(page).toHaveURL(/mock=success/);
  expect(await event("begin_checkout")).toContain("episode-0474-2");
});

test("retired original, watermarked preview and guest ZIP access", async ({ request }) => {
  const base = "/api/works/episode/0474";
  expect((await request.get(base + "/download?variant=1")).status()).toBe(410);
  const preview = await request.get(base + "/wallpaper/preview?variant=1&role=mobile_hd");
  expect(preview.headers()["content-type"]).toBe("image/webp");
  const zip = await request.get(base + "/wallpaper/download?variant=1", { maxRedirects: 0 });
  expect(zip.status()).toBe(307);
  expect(zip.headers().location).toContain("/auth/login");
});
