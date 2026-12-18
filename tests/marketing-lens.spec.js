import { expect, test } from "@playwright/test";

// The marketing thinking in each work is made visible with one honest line and a small "Marketing lens" label, in the Showcase and in the Garage.
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`marketing lens ${lang} ${width}px: the Showcase and the Garage name the marketing idea in the works that have one`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.goto(`/?lang=${lang}`);
      const label = lang === "zh" ? "行銷視角" : "Marketing lens";
      // Since the works row was reorganised, four of these sit in the folded "More interactive works" list: open it first.
      await page.evaluate(() => { document.querySelectorAll("#showcase details").forEach((d) => { if (d.querySelector("[data-lens]")) d.open = true; }); });
      const showcase = page.locator("#showcase [data-lens]");
      // 5 since 2026-12-04: the gallery and Music Lounge cards (each with a lens line) left the works row; they live in the AI Arts block under the rooms
      await expect(showcase).toHaveCount(5);
      for (const line of await showcase.all()) {
        await expect(line).toContainText(label);
        // the site inserts zero-width break hints into Chinese text; drop them before measuring
        expect((await line.innerText()).replace(/\u200b/g, "").replace(label, "").trim().length).toBeGreaterThan(12);
      }
      await page.evaluate(() => { document.getElementById("garage-more")?.setAttribute("open", ""); });
      const garage = page.locator("#garage [data-lens]");
      await expect(garage).toHaveCount(6);
      for (const line of await garage.all()) await expect(line).toContainText(label);
      // the lines are about marketing ideas and carry no result claims
      const text = (await showcase.allInnerTexts()).concat(await garage.allInnerTexts()).join(" ");
      expect(text).not.toMatch(/\d+\s*%|ROI|轉換率|conversion rate|guarantee|保證/i);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}
