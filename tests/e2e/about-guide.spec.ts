import { expect, test } from "@playwright/test";

test("About connects the wallpaper catalog and IMAGINE", async ({ page }) => {
  await page.addInitScript(() => { document.cookie = "whatif_lang=ja; path=/"; });
  await page.goto("/about");
  const guide = page.locator("article");
  await guide.locator('a[href="#imagine"]').click();
  await expect(page.locator("#imagine h2")).toBeInViewport();
  await expect(guide.getByRole("link", {name: /IMAGINEを開く/})).toHaveAttribute("href", "/imagine");
  await expect(guide.locator('a[href="/imagine/phone"]')).toBeVisible();
  await expect(guide.locator('a[href="/plans"]')).toBeVisible();
  await guide.locator('a[href="#wallpapers"]').click();
  await expect(guide.locator('a[href$="/wallpaper"]').first()).toContainText("$1");
  await guide.locator('a[href*="wallpaperOnly"]').click();
  await expect(page.getByRole("button", { name: "壁紙", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("the former opening leads to About and the guide supports all five languages", async ({ page }) => {
  await page.goto("/about/art");
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('a[href="/about/art"]')).toHaveCount(0);
  for (const [language, code, shop, start] of [
    ["日本語", "ja", "壁紙を買う", "IMAGINEを開く"],
    ["English", "en", "Shop wallpapers", "Open IMAGINE"],
    ["简体中文", "zh-CN", "购买壁纸", "打开 IMAGINE"],
    ["繁體中文", "zh-TW", "購買桌布", "開啟 IMAGINE"],
    ["한국어", "ko", "배경화면 구매", "IMAGINE 열기"],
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
