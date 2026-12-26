import { expect, test } from "@playwright/test";

// The marketing thinking in each work is made visible with one honest line and a small "Marketing lens" label, in the Showcase and in the Garage.
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`marketing lens ${lang} ${width}px: the Showcase and the Garage name the marketing idea in the works that have one`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      const label = lang === "zh" ? "行銷視角" : "Marketing lens";
      const text = [];
      for (const [view, section, toggle, count] of [
        ["arts", "#showcase", "details:has([data-lens]) > summary", 5],
        ["more", "#garage", "#garage-more > summary", 6],
      ]) {
        await page.goto('/?lang=' + lang + '&view=' + view);
        const collection = page.locator(section);
        await collection.locator(toggle).click();
        const lines = collection.locator("[data-lens]");
        await expect(lines).toHaveCount(count);
        for (const line of await lines.all()) {
          await expect(line).toBeVisible();
          const value = (await line.innerText()).replace(/[\u200b-\u200d\ufeff]/g, "");
          expect(value).toContain(label);
          expect(value.replace(label, "").trim().length).toBeGreaterThan(12);
          text.push(value);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      }
      expect(text.join(" ")).not.toMatch(/\d+\s*%|ROI|轉換率|conversion rate|guarantee|保證/i);
    });
  }
}
