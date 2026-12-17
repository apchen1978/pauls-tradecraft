import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`everyday workshop ${lang} ${width}px: four cards with covers, after the games, nothing scrolls sideways`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}#everyday-workshop`);
      const section = page.locator("#everyday-workshop");
      await expect(section).toHaveCount(1);
      // it comes right after the creative bands (the games row and the lyrics workbench band)
      const order = await page.evaluate(() => {
        const a = document.querySelector("#gaming-world"), b = document.querySelector("#everyday-workshop");
        return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
      });
      expect(order).toBe(true);
      const links = section.locator("ol a");
      await expect(links).toHaveCount(4);
      const hrefs = await links.evaluateAll((nodes) => nodes.map((n) => new URL(n.href).pathname));
      expect(hrefs).toEqual(["/prototype/time-fit/", "/prototype/payback/", "/prototype/stock-left/", "/prototype/bible-chart/"]);
      // each card has a decorative cover that loads
      const covers = section.locator("ol img");
      await expect(covers).toHaveCount(4);
      await section.scrollIntoViewIfNeeded();
      for (let i = 0; i < 4; i++) {
        await covers.nth(i).scrollIntoViewIfNeeded();
        await expect.poll(() => covers.nth(i).evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
}

test("everyday workshop: the prototype pages load their cover", async ({ page }) => {
  for (const name of ["time-fit", "payback", "stock-left", "bible-chart"]) {
    await page.goto(`/prototype/${name}/`);
    const img = page.locator("img.cover");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
