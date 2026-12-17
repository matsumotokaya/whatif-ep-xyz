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
