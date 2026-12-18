import { expect, test } from "@playwright/test";

test("About connects the wallpaper catalog and templates", async ({ page }) => {
  await page.addInitScript(() => { document.cookie = "whatif_lang=ja; path=/"; });
  await page.goto("/about");
  const guide = page.locator("article");
  await guide.locator('a[href="#imagine"]').click();
  await expect(page.locator("#imagine h2")).toBeInViewport();
  await expect(guide.getByRole("link", {name: /テンプレートを選ぶ/})).toHaveAttribute("href", "/imagine");
  await expect(guide.locator('a[href="/imagine/phone"]')).toBeVisible();
  await expect(guide.locator('a[href="/plans"]')).toBeVisible();
  await guide.locator('a[href="#wallpapers"]').click();
  await expect(guide.locator('a[href$="/wallpaper"]').first()).toContainText("$1");
  await guide.locator('a[href="/shop"]').click();
  await expect(page.getByRole("heading", { name: /すべての商品/ })).toBeVisible();
});

test("the former opening leads to About and the guide supports all five languages", async ({ page }) => {
  await page.goto("/about/art");
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('a[href="/about/art"]')).toHaveCount(0);
  for (const [language, code, shop, start] of [
    ["日本語", "ja", "壁紙を買う", "テンプレートを選ぶ"],
    ["English", "en", "Shop wallpapers", "Browse templates"],
    ["简体中文", "zh-CN", "购买壁纸", "选择模板"],
    ["繁體中文", "zh-TW", "購買桌布", "選擇範本"],
    ["한국어", "ko", "배경화면 구매", "템플릿 선택"],
  ]) {
    await page.locator("header").getByRole("button", { name: "Switch language" }).click();
    await page.getByRole("button", { name: language, exact: true }).click();
    const guide = page.locator("article");
    await expect(guide).toHaveAttribute("lang", code);
    await expect(guide.locator('a[href="#wallpapers"]')).toContainText(shop);
    await expect(guide.locator('a[href="/imagine"]')).toContainText(start);
    await expect(guide.locator("ol li")).toHaveCount(3);
  }
});

test("WHATIF menu and pricing distinguish one-time purchases from Premium", async ({ page }) => {
  await page.addInitScript(() => { document.cookie = "whatif_lang=ja; path=/"; });
  await page.goto("/plans");
  await expect(page.locator('main a[href="/shop"]')).toBeInViewport();
  await expect(page.locator("#premium")).toContainText("WHATIF Premium");
  await expect(page.locator("#premium")).toContainText("$3");
  await expect(page.locator("#free")).toContainText("$0");
  await page.locator("header button").last().click();
  await expect(page.locator('nav a[href="/plans"]').first()).toContainText("WHATIF Premium");
  await page.locator('nav a[href="/imagine"]').first().click();
  await expect(page.locator("#templates")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("IMAGINE");
  await page.goto("/imagine/about");
  await expect(page).toHaveURL(/\/about#imagine$/);
});
