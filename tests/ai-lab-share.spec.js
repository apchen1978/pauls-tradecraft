import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`share button ${lang} ${width}px: one tap copies the AI Lab address and says so`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/ai-lab/?lang=${lang}#c8`);
      const btn = page.locator("#share-lab-btn");
      await expect(btn).toBeVisible();
      const box = await btn.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(34);
      // the header must not scroll sideways because of the new button
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      await btn.click();
      const text = await page.evaluate(() => navigator.clipboard.readText());
      // the whole lab (the entrance), not the chapter the reader happens to be on, and the language is kept
      expect(text).toBe(`${new URL(page.url()).origin}/ai-lab/${lang === "en" ? "?lang=en" : ""}`);
      expect(text).not.toContain("#");
      await expect(page.locator("#share-toast")).toHaveClass(/is-on/);
      await expect(page.locator("#share-toast")).toContainText(lang === "zh" ? "已複製" : "copied");
    });
  }
}

test("share button follows a language switch", async ({ page }) => {
  await page.goto("/ai-lab/?lang=zh");
  await expect(page.locator("#share-lab-btn")).toContainText("複製連結");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await expect(page.locator("#share-lab-btn")).toContainText("Copy link");
});
