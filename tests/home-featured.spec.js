import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`home ${lang} ${width} keeps the same four demos and reveals destinations`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto("/?lang=" + lang);
      const selected = page.locator("#selected-works ol > li");
      await expect(selected).toHaveCount(4);
      const hero = page.locator('[data-testid="hero-works"] li');
      const clean = s => s.replace(/[\s\u200b]/g, "");
      const demos = ["overseas-lead-discovery-demo", "commercial-decision-desk", "trade-profit-navigator-demo", "supplier-scorecard"];
      for (const [i, slug] of demos.entries()) {
        const row = selected.nth(i);
        const title = clean(await row.locator("h3").innerText()).slice(2);
        expect(clean(await hero.nth(i).innerText())).toContain(title);
        const link = row.getByRole("link");
        await expect(link).toBeVisible();
        const url = new URL(await link.getAttribute("href"), page.url());
        expect(url.pathname).toContain("/" + slug + "/");
        expect(url.searchParams.get("lang") || "zh").toBe(lang);
      }
      await expect(page.locator("details[data-collection][open]")).toHaveCount(0);
      expect(await page.evaluate(() => document.body.scrollHeight)).toBeLessThan(10000);
      const results = page.locator("#one-deal details");
      await results.locator("summary").click();
      await expect(results.locator("#one-deal-note")).toBeVisible();
      await expect(results.locator("dd:visible")).toHaveCount(4);
      await page.locator('#top a[href="#works"]:visible').click();
      await expect(page.locator("#works")).toBeInViewport();
      await page.locator('#top a[href="#garage-branch-light-tech"]:visible').click();
      await expect(page.locator("#garage-branch-light-tech")).toBeInViewport({ timeout: 8000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
}
