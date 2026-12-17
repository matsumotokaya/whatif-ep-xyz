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
  await expect(page.getByText("無料画像を保存")).toBeVisible();
  await offer.click();
  await expect(page).toHaveURL(/\/0474\/wallpaper$/);
  const buy = page.getByRole("button", { name: "$1 で購入する" });
  await expect(buy).toBeInViewport();
  await expect(page.getByText(/アカウント登録は不要/)).toBeInViewport();
  await expect(page.getByText("無料画像と壁紙の違い")).toBeVisible();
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
