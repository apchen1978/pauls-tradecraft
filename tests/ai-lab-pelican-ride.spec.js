import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Pelican ride · ${lang} ${width}px · enter from AI Lab, change scene, read how it was made, return`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const entry = page.locator("#pelican-ride-entry a:visible");
      await expect(entry).toHaveCount(1);
      await entry.click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/pelican-ride/\\?lang=${lang}`));
      await expect(page.locator("#place")).toHaveText(lang === "zh" ? "海邊" : "The coast");
      await page.locator("#r5").click();
      await expect(page.locator("#place")).toHaveText(lang === "zh" ? "月球" : "The Moon");
      await page.locator("#about-btn").click();
      await expect(page.locator("#about")).toBeVisible();
      await page.locator("#ab-x").click();
      await expect(page.locator("#about")).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.locator("#back").click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/\\?lang=${lang}#pelican-ride-entry$`));
      expect(errors).toEqual([]);
    });
  }
}
