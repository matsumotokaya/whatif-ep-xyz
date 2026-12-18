import { expect, test } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.cookie = "whatif_lang=ja; path=/";
    Reflect.set(window, "gtag", (kind: string, name: string, data: unknown) => {
      if (kind === "event") sessionStorage.setItem(name, JSON.stringify(data));
    });
  });
  await page.route("**/rest/v1/rpc/**", (r) => r.fulfill({ json: null }));
  await page.route("**/rest/v1/templates?*", (r) =>
    r.fulfill({
      json: {
        id: new URL(r.request().url()).searchParams.get("id")?.slice(3),
        name: "Sample",
        width: 1080,
        height: 1350,
        canvas_color: "#303344",
        plan_type: "free",
        elements: [],
      },
    }),
  );
});
test("a visitor can personalize, export, then open the original pack", async ({ page }) => {
  await page.goto("/works/episode/0474");
  await page.getByRole("link", { name: "この作品に名前や文字を入れる" }).click();
  const input = page.getByPlaceholder("名前や短い言葉");
  await expect(input).toBeVisible({ timeout: 45000 });
  await expect(page.locator("canvas").first()).toBeVisible();
  await input.fill("TestPerson");
  await page.getByRole("button", { name: "文字を追加", exact: true }).click();
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeEnabled();
  const file = page.waitForEvent("download", { timeout: 15000 });
  await page.getByRole("button", { name: "PNG", exact: true }).click();
  expect((await file).suggestedFilename()).toMatch(/\.png$/);
  await page.getByRole("button", { name: /元の絵柄の壁紙/ }).click();
  await expect(page).toHaveURL(/0474\/wallpaper$/);
  for (const key of [
    "gallery_edit_click",
    "editor_open",
    "editor_first_edit",
    "editor_export_click",
    "editor_export_started",
    "editor_wallpaper_click",
  ]) {
    const data = await page.evaluate((k) => sessionStorage.getItem(k), key);
    expect(data ?? "", key).toContain("episode-0474-1");
    expect(data).not.toContain("TestPerson");
  }
  await page.goto("/works/episode/0474");
  await page.getByRole("link", { name: "この作品に名前や文字を入れる" }).click();
  await expect(input).toBeVisible();
  await page.getByRole("button", { name: /作品に戻る/ }).click();
  await expect(page).toHaveURL(/0474$/);
  expect(await page.evaluate(() => localStorage.getItem("banalist_guest_banner"))).toContain(
    "TestPerson",
  );
});
test("another guest design stays intact on cancel", async ({ page }) => {
  await page.goto("/works/episode/0474");
  await page.evaluate(() =>
    localStorage.setItem("banalist_guest_banner", JSON.stringify({ template: { id: "other" } })),
  );
  await page.getByRole("link", { name: "この作品に名前や文字を入れる" }).click();
  await page.getByRole("dialog").getByRole("button").first().click();
  await expect(page).toHaveURL(/0474$/);
  expect(await page.evaluate(() => localStorage.getItem("banalist_guest_banner"))).toContain(
    "other",
  );
});

test("a signed-out visitor can exclude this browser and still edit", async ({ page }) => {
  await page.goto("/imagine/legal/privacy");
  const option = page.getByRole("checkbox", { name: /このブラウザ/ });
  await Promise.all([page.waitForEvent("load"), option.click()]);
  await expect(option).toBeChecked();
  await page.goto("/works/episode/0474");
  await page.getByRole("link", { name: "この作品に名前や文字を入れる" }).click();
  await expect(page.getByPlaceholder("名前や短い言葉")).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("editor_open"))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem("gallery_edit_click"))).toBeNull();
});

test("a failed template load offers a way back to the selected artwork", async ({ page }) => {
  await page.route("**/rest/v1/templates?*", (route) => route.fulfill({ status: 404, json: {} }));
  await page.goto("/edit?template=missing&fromWork=episode:0474:2:pack");
  await page.locator("main button").filter({hasText: /戻る|Back/}).first().click({timeout:15000});
  await expect(page).toHaveURL(/0474\?variant=2$/);
});
