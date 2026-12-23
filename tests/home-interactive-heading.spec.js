import { expect, test } from "@playwright/test";

function luminance(rgb) {
  const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map(Number).map((n) => {
    const x = n / 255;
    return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

for (const lang of ["zh", "en"]) {
  for (const width of [320, 390, 768, 1440]) {
    test(`showcase heading and directory stay legible at ${width}px in ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      await page.goto("/?lang=" + lang + "&view=arts");
      const section = page.locator("#showcase");
      await section.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      const colors = await section.evaluate((node) => ({
        bg: getComputedStyle(node).backgroundColor,
        label: getComputedStyle(node.querySelector("p")).color,
        heading: getComputedStyle(node.querySelector("h2")).color,
      }));
      expect(colors.label).toBe("rgb(236, 203, 148)");
      expect(colors.heading).toBe("rgb(255, 247, 233)");
      for (const color of [colors.label, colors.heading]) {
        expect((luminance(color) + .05) / (luminance(colors.bg) + .05)).toBeGreaterThanOrEqual(4.5);
      }
      for (const [view, selector, count] of [
        ["arts", "#showcase-heading", 1],
        ["lab", "#animated-stories-heading", 1],
        ["business", "#one-deal-heading, #library-heading", 2],
        ["home", "#explore-heading, #about h2, #contact h2", 3],
      ]) {
        if (view !== "arts") await page.goto("/?lang=" + lang + "&view=" + view);
        const headings = page.locator(selector);
        await expect(headings).toHaveCount(count);
        expect(await headings.evaluateAll(nodes => nodes.every(h =>
          h.clientWidth > 0 && h.scrollWidth <= h.clientWidth + 1 && h.scrollHeight <= h.clientHeight + 1
        ))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      const groups = page.locator("#explore-work a");
      await expect(groups).toHaveCount(5);
      await groups.first().press("Enter");
      await expect(page.locator("#one-deal")).toBeVisible();
      await page.locator("#top a").press("Enter");
      await expect(page.locator("#explore-work")).toBeInViewport();
    });
  }
}
