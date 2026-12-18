import { expect, test } from "@playwright/test";

test("the mixed shop separates the four sold-out products from the $1 purchase flow", async ({
  page,
}) => {
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
  });
  await page.goto("/shop");
  const cards = page.getByRole("article");
  const first = await cards.locator("h2").first().innerText();
  expect(first).toMatch(/EPISODE/);
  const names = await cards.locator("h2").allTextContents();
  expect(new Set(names.slice(0, 4).map((name) => name.split(" / ")[0])).size).toBe(4);
  await expect(cards.nth(4)).toContainText("SOLD OUT");
  await page.getByRole("link", { name: "アパレル", exact: true }).click();
  await expect(page).toHaveURL(/category=apparel/);
  await expect(cards).toHaveCount(4);
  await expect(cards.getByRole("button").getByText("SOLD OUT", { exact: true })).toHaveCount(4);
  await expect(page.locator('a[href*="/wallpaper"]')).toHaveCount(0);
  await expect(page.getByText(/Stripe/)).toHaveCount(0);
  for (let i = 0; i < 4; i++) {
    const card = cards.nth(i);
    await card.getByRole("button").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link")).toHaveAttribute(
      "href",
      /^https:\/\/whatif\.stores\.jp\/items\/[0-9a-f]{24}$/,
    );
    const photos = dialog.getByRole("button", { name: /商品写真/ });
    for (let n = 0; n < (await photos.count()); n++) {
      await photos.nth(n).click();
      await expect(photos.nth(n)).toHaveAttribute("aria-pressed", "true");
      const image = dialog.getByRole("img", { name: /oz/ });
      await expect(image).toHaveAttribute("src", new RegExp("-" + n + "\\.webp$"));
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
  }
  await page.getByRole("link", { name: /壁紙.*\$1/ }).click();
  await expect(page).toHaveURL(/category=wallpapers/);
  await expect(page.getByRole("heading", { name: /すべての壁紙/ })).toBeVisible();
  await expect(cards.getByRole("button").getByText("SOLD OUT", { exact: true })).toHaveCount(0);
  await expect(cards.first().getByRole("link")).toHaveAttribute("href", /wallpaper/);
});
test("apparel keyword search finds only the archived crewneck", async ({ page }) => {
  await page.goto("/shop?q=sweatshirt");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText("WTF-EXPERIMENT 0003");
});
