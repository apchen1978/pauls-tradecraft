import { expect, test } from "@playwright/test";

// The three-question retelling was merged into 「一筆訂單，四個決定」.
// The homepage keeps one explanation of the four business works.
for (const lang of ["zh", "en"]) {
  test(`${lang}: one explanation of the four decisions, no second question section`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator("#three-questions")).toHaveCount(0);
    const cards = page.locator("#one-deal ol > li");
    await expect(cards).toHaveCount(4);
    await expect(page.locator("#one-deal")).toContainText(lang === "zh" ? "成效未驗證" : "unverified");
  });
}
