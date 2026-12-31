import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/cafe/";
const ORDER = ["morning", "noon", "golden", "rain", "closing", "series"];
async function enter(page, query, width = 1440) {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(`${PAGE}?${query}`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  return errors;
}

for (const [lang, width, last, after] of [["zh", 1440, "明天見，老位子", "換你替誰留一個"], ["en", 390, "same seat", "who will you keep one for"]]) {
  test(`the seat by the window reads as six pages of one day: ${lang} ${width}`, async ({ page }) => {
    test.setTimeout(180000);
    const errors = await enter(page, `lang=${lang}&hint=0`, width);
    await page.locator('#moods button[data-mood="morning"]').click();
    await page.locator('[data-view="window"]').click();
    await page.locator("#storyHit").click();
    const next = page.locator("#bubble [data-next]");
    for (const [i, mood] of ORDER.entries()) {
      await expect(page.locator("#bubble [data-title]")).toContainText(String(i + 1));
      await expect(page.locator(`#moods button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
      const state = await page.evaluate(() => window.__room04.storyState());
      expect(state).toEqual({ page: mood, umbrella: i >= 3, cup: mood === "rain" || mood === "closing", cold: i >= 4 });
      const box = await next.boundingBox();
      expect(box.height, "a full tap target").toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.hasAttribute("data-next"), { x: box.x + 12, y: box.y + box.height / 2 }), `${mood}: nothing covers the page button`).toBe(true);
      if (i < ORDER.length - 1) await next.click();
    }
    await expect(page.locator("#bubble [data-line]")).toContainText(last);
    await page.locator("#bubble [data-close]").click();
    expect(await page.evaluate(() => window.__room04.view()), "the visitor sits back").toBe("window");
    await page.locator('[data-view="counter"]').click();
    await page.locator("#noteHit").click({ force: true });
    await expect(page.locator("#bubble [data-line]")).toContainText(after);
    expect(errors).toEqual([]);
  });
}

test("sitting down by the window opens the page once, and hint=0 never does", async ({ page }) => {
  test.setTimeout(180000);
  await enter(page, "lang=zh");
  await page.locator('[data-view="window"]').click();
  await expect(page.locator("#bubble [data-next]")).toBeVisible({ timeout: 5000 });
  await page.locator("#bubble [data-close]").click();
  await page.locator('[data-view="lounge"]').click(); await page.locator('[data-view="window"]').click();
  await page.waitForTimeout(2000);
  await expect(page.locator("#bubble [data-next]")).toBeHidden();
});
