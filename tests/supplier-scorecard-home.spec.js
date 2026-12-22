import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`supplier scorecard appears in the business decision rail and works (${lang}, ${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const missingImages = [];
      page.on("response", (response) => {
        if (response.url().includes("/images/cover-biz-supplier") && !response.ok()) {
          missingImages.push(response.status());
        }
      });
      await page.goto(`/?lang=${lang}&view=business`, { waitUntil: "networkidle" });

      const cards = page.locator("#one-deal ol > li");
      await expect(cards).toHaveCount(4);
      const supplier = cards.nth(3).locator("a");
      await expect(supplier).toContainText(lang === "zh" ? "供應商評級台" : "Supplier Scorecard");
      await expect(supplier).toHaveAttribute("href", `/prototype/supplier-scorecard/?lang=${lang}`);
      await expect(supplier).not.toHaveAttribute("target", "_blank");
      await expect(page.locator("#supplier-scorecard > a")).toHaveAttribute("href", `/prototype/supplier-scorecard/?lang=${lang}`);
      for (const asset of ["cover-biz-supplier.webp", "cover-biz-supplier-800.webp"]) {
        expect((await page.request.get(`/images/${asset}`)).status()).toBe(200);
      }
      expect(missingImages).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}
