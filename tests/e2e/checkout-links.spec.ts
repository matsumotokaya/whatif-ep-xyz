import { expect, test } from "@playwright/test";

test("legacy policy links, purchase disclosures and contact routes stay reachable", async ({ page, request }) => {
  await page.addInitScript(() => { document.cookie = "whatif_lang=ja; path=/"; });
  for (const slug of ["terms", "privacy", "security", "specified-commercial-transactions-act"]) {
    const res = await request.get("/imagine/legal/" + slug);
    expect(res.ok()).toBeTruthy();
    expect(new URL(res.url()).pathname).toBe("/legal/" + slug);
  }
  await page.goto("/plans");
  await page.getByRole("link", { name: "販売条件・返金について" }).first().click();
  await expect(page.locator("#refunds")).toContainText("二重請求");
  await expect(page.locator("body")).toContainText("1米ドル");
  await expect(page.locator("body")).toContainText("月額3米ドル");
  await page.reload();
  await expect(page.locator("#refunds")).toBeInViewport();
  await page.goto("/legal/terms");
  await expect(page.getByText(/壁紙はログインせず/)).toBeVisible();
  await page.goto("/legal/security");
  await expect(page.locator('a[href="/imagine/contact"]').first()).toBeVisible();
  await page.goto("/contact");
  await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
});

test("cancel return and an unverified purchase flag never report revenue", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "gtag", { value: (kind: string, name: string) => {
      if (kind === "event") sessionStorage.setItem(name, "1");
    } });
  });
  const path = "/works/episode/0474/wallpaper?variant=1";
  await page.route("**/wallpaper/checkout", route => route.fulfill({ json: { url: path + "&checkout=cancel" } }));
  await page.goto(path);
  await page.getByRole("button", { name: /\$1/ }).first().click();
  await page.waitForURL(/checkout=cancel/);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("checkout_cancel"))).toBe("1");
  await page.goto(path + "&purchased=1");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("checkout_unconfirmed"))).toBe("1");
  expect(await page.evaluate(() => sessionStorage.getItem("purchase"))).toBeNull();
  await expect(page.locator('a[href$="#refunds"]').first()).toBeVisible();
});
