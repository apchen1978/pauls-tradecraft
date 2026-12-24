import { expect, test } from "@playwright/test";

const EMAIL = "/prototype/the-unanswered-email/";
const STORY = "/prototype/ask-xiuqin/";
const watch = (page) => { const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); return errors; };
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const [width, lang] of [[1440, "zh"], [390, "en"], [320, "zh"]]) {
  test(`the unanswered email: evidence opens, the answer moves the advice, the rule travels · ${width} ${lang}`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${EMAIL}?lang=${lang}`);
    await page.locator("[data-go]").click();
    await page.locator("[data-skip]").click();
    await expect(page.locator(".blank b").first()).toHaveText("187");
    await page.locator("[data-file=pl3]").first().click();
    await expect(page.locator("#paper mark")).toContainText("121");
    await page.locator("[data-shut]").click();
    await page.locator("[data-phone=yes]").click();
    const before = await page.locator(".next").innerText();
    await page.locator("[data-phone=no]").click();
    expect(await page.locator(".next").innerText()).not.toBe(before);
    await page.locator("[data-way=replace]").click();
    await expect(page.locator("[data-within]")).toContainText("39");
    await page.locator("[data-limit]").fill("300");
    await page.locator("[data-keep]").click();
    await page.locator("[data-copy]").click();
    await expect(page.locator("#prompt")).toHaveValue(/US\$300/);
    await expect(page.locator(".bonus .blank b")).toHaveText("153");
    expect(await fits(page)).toBe(true);
    if (lang === "en") expect(await page.locator("#app").innerText()).not.toMatch(/[\u3400-\u9fff]/);
    await page.locator("#lang").click();
    await expect(page.locator("[data-way=replace]")).toHaveAttribute("aria-pressed", "true");
    expect(errors).toEqual([]);
  });
}

for (const width of [390, 320, 1280]) {
  test(`six pictures: all load, phone words stay inside the screen · ${width}`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width, height: 844 });
    await page.goto(STORY);
    const pictures = page.locator(".pic img");
    await expect(pictures).toHaveCount(6);
    for (let i = 0; i < 6; i += 1) {
      await pictures.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => pictures.nth(i).evaluate((x) => x.naturalWidth)).toBe(1200);
    }
    expect(await page.locator(".screen").evaluate((x) => x.scrollHeight <= x.clientHeight && x.scrollWidth <= x.clientWidth)).toBe(true);
    expect(await fits(page)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("both works can be shared by link but stay out of search", async ({ page, request }) => {
  for (const path of [EMAIL, STORY]) {
    await page.goto(path);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect((await request.get(new URL(image).pathname)).headers()["content-type"]).toContain("image/jpeg");
  }
});
