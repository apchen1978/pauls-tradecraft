import { test, expect } from "@playwright/test";

const S = "/prototype/one-sentence/", D = "/prototype/seven-days/";
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [width, height] of [[390, 844], [320, 700], [1280, 900]]) {
  test(`one sentence: finish, replay, then the visitor's own words · ${width}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(S);
    await page.locator("[data-go]").click();
    for (const kind of ["loud", "vague", "loud"]) await page.locator(`[data-pick="${kind}"]`).click();
    await page.locator(".play").click();
    // With reduced motion the visitor turns every scene.
    for (let i = 1; i < 5; i++) await page.locator(`[data-scene="${i}"]`).click();
    await expect(page.locator(".frame em")).toHaveText("走樣 3 次");
    await expect(page.locator(".reel .bad")).toHaveCount(4);
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await page.locator("[data-own]").click();
    await page.locator("#mine").fill('We <b>need</b> it "soon"');
    await expect(page.locator(".marked b")).toHaveCount(0);
    await expect(page.locator(".marked")).toContainText("<b>");
    await page.locator('[data-try="0"]').click();
    await expect(page.locator(".read li")).toContainText(["語氣是「希望」", "有時間", "說的是「收到」"]);
    await expect(page.locator("#factoryText")).toContainText("We’d love to receive the samples by March 20");
    for (const b of await page.locator("main button:visible").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await wide(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
  test(`seven days: the visitor's own cards sort themselves · ${width}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto(D);
    await page.locator("[data-mine]").click();
    await page.locator('[data-name="0"]').fill("<i>A</i>");
    await page.locator('[data-name="1"]').fill("藍西裝");
    await page.locator('[data-clue="how"][data-at="0"]').check();
    for (const k of ["use", "date", "amount", "pays"]) await page.locator(`[data-clue="${k}"][data-at="1"]`).check();
    await expect(page.locator(".order b")).toHaveText(["藍西裝", "<i>A</i>"]);
    await expect(page.locator(".order li").first()).toContainText("直接談試單");
    await page.locator("[data-add]").click();
    await expect(page.locator('[data-name="2"]')).toBeFocused();
    await expect(page.locator('[data-name="1"]')).toHaveValue("藍西裝");
    for (const b of await page.locator("main button:visible, .tick").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await wide(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("the replay plays by itself and stops when the visitor leaves it", async ({ page }) => {
  await page.goto(S);
  await page.locator("[data-go]").click();
  for (const kind of ["clear", "clear", "clear"]) await page.locator(`[data-pick="${kind}"]`).click();
  await page.clock.install();
  await page.locator(".play").click();
  await expect(page.locator(".frame small")).toContainText("一開始");
  await page.clock.runFor(40000);
  await expect(page.locator(".frame em")).toHaveText("一路都在");
  await page.locator("#film [data-film]").click();
  await page.locator("[data-own]").click();
  await page.clock.runFor(40000);
  await expect(page.locator("#mine")).toBeVisible();
});

test("links to the visitor's own page open it directly", async ({ page }) => {
  await page.goto(S + "#mine");
  await expect(page.locator("#mine")).toBeVisible();
  await page.goto(D + "#mine");
  await expect(page.locator("fieldset")).toHaveCount(2);
});
