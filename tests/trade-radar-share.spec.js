import { expect, test } from "@playwright/test";
import { fullDesk } from "./radar-full-desk.js";

test.use(fullDesk);

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`TradeRadar share button ${lang} ${width}px: copies clean URL with feedback and zero overflow`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/prototype/trade-radar/?guide=0&lang=${lang}`);

      const btn = page.locator("#share");
      await expect(btn).toBeVisible();
      await expect(btn).toContainText(lang === "zh" ? "分享" : "Share");
      const box = await btn.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(width <= 760 ? 44 : 36);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      await btn.click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      const origin = new URL(page.url()).origin;
      expect(copied).toBe(`${origin}/prototype/trade-radar/?lang=${lang}`);
      expect(copied).not.toContain("guide=");
      await expect(btn).toHaveClass(/is-copied/);
      await expect(btn).toContainText(lang === "zh" ? "已複製" : "Copied");
      await expect(page.locator("#notice")).toContainText(lang === "zh" ? "已複製" : "copied");
    });
  }
}

test("TradeRadar share button follows language switch and preserves active case or product context", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  // Freight case URL preserved cleanly
  await page.goto("/prototype/trade-radar/?lang=zh&case=freight");
  await expect(page.locator("#share")).toContainText("分享");
  await page.locator("#share").click();
  const origin = new URL(page.url()).origin;
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${origin}/prototype/trade-radar/?lang=zh&case=freight`);

  // Language switch resets copied label and updates text to Share
  await page.locator("#language").click();
  await expect(page.locator("#share")).toContainText("Share");
  await expect(page.locator("#share")).not.toHaveClass(/is-copied/);
  await page.locator("#share").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${origin}/prototype/trade-radar/?lang=en&case=freight`);

  // Japan pet bowl preset preserves product=jp cleanly
  await page.goto("/prototype/trade-radar/?guide=0&lang=en&product=jp");
  await page.locator("#share").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${origin}/prototype/trade-radar/?lang=en&product=jp`);

  // Eighth product (Taiwan-made tools for US) preserves product=tools-us cleanly without colliding with US luggage
  await page.goto("/prototype/trade-radar/?guide=0&lang=zh&product=tools-us");
  await page.locator("#share").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${origin}/prototype/trade-radar/?lang=zh&product=tools-us`);

  // Cross-industry Diagnostic Engine (UAE Wallpaper) preserves mode=engine & industry=wallpaper-ae
  await page.goto("/prototype/trade-radar/?lang=zh&mode=engine&industry=wallpaper-ae");
  await page.locator("#share").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${origin}/prototype/trade-radar/?lang=zh&mode=engine&industry=wallpaper-ae`);
});
