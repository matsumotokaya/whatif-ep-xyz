import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";

test("One Tap requests once, exchanges only after consent and keeps manual login available", async ({
  page,
  baseURL,
}) => {
  // Simulate the permitted origin with local HTML and mocked identity services.
  const origin = "https://whatif-ep.xyz";
  const local = new URL(baseURL!);
  test.skip(!["localhost", "127.0.0.1"].includes(local.hostname));
  await page.route(origin + "/**", async (route) => {
    const url = new URL(route.request().url());
    if (route.request().resourceType() === "image") return route.abort();
    const response = await route.fetch({
      url: local.origin + url.pathname + url.search,
      maxRedirects: 0,
    });
    await route.fulfill({ response });
  });
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
  });
  let prompts = 0,
    attempts = 0;
  await page.route("https://accounts.google.com/gsi/client", (route) => {
    prompts++;
    return route.fulfill({
      contentType: "application/javascript",
      body: `
      window.google={accounts:{id:{
        initialize(options){this.options=options},
        prompt(){
          const b=document.createElement('button');
          b.textContent='Test consent';
          b.dataset.auto=String(this.options.auto_select);
          b.dataset.hash=this.options.nonce;
          b.onclick=()=>this.options.callback({credential:'test-only'});
          document.body.prepend(b)
        },
        cancel(){}
      }}};
    `,
    });
  });
  await page.route("**/auth/v1/token**", (route) => {
    attempts++;
    return route.fulfill({ status: 400, json: { error: "invalid_grant" } });
  });
  await page.goto(origin + "/about");
  const button = page.getByRole("button", { name: "Test consent" });
  await expect(button).toHaveAttribute("data-auto", "false");
  expect(attempts).toBe(0);
  const hashed = await button.getAttribute("data-hash");
  const request = page.waitForRequest((req) => req.url().includes("grant_type=id_token"));
  await button.evaluate((node: HTMLElement) => node.click());
  const { nonce, id_token, provider } = (await request).postDataJSON();
  expect(provider).toBe("google");
  expect(id_token).toBe("test-only");
  expect(createHash("sha256").update(nonce).digest("hex")).toBe(hashed);
  await expect(page.getByRole("link", { name: /別の方法でログイン/ })).toBeVisible();
  await page.reload();
  await expect(page.locator('header a[href*="/auth/login"]').first()).toBeVisible();
  await expect(button).toHaveCount(0);
  expect(prompts).toBe(1);
  expect(attempts).toBe(1);
  await page.unrouteAll({ behavior: "wait" });
});

test("login explains bookmarks, multiple saved designs and guest access", async ({ page }) => {
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
  });
  await page.goto("/auth/login");
  await expect(page.getByText(/好きな作品をブックマーク/)).toBeVisible();
  await expect(page.getByText(/壁紙の単品購入はログイン不要/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Google/ })).toBeVisible();
});
