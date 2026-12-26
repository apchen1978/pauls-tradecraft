import { expect, test } from "@playwright/test";

// The three-question retelling was merged into 「一筆訂單，四個決定」.
// The homepage keeps one explanation of the four business works.
for (const lang of ["zh", "en"]) {
  test(`${lang}: one explanation of the four decisions, no second question section`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator("#three-questions")).toHaveCount(0);
    const disclosure = lang === "zh" ? "成效未驗證" : "Commercial outcomes are unverified";
    const body = (await page.locator("body").innerText()).replaceAll("\u200b", "");
    expect(body.split(disclosure)).toHaveLength(2);
    await expect(page.locator("footer")).toContainText(disclosure);
    await checkOrder(page.locator("#four-decisions ol > li"), [
      "commercial-decision-desk", "trade-profit-navigator-demo", "supplier-scorecard", "commercial-pack",
    ]);

    await page.locator('#explore-work a[href*="view=business"]').click();
    await expect(page.locator("#three-questions")).toHaveCount(0);
    await checkOrder(page.locator("#one-deal ol > li"), [
      "trade-radar", "commercial-decision-desk", "trade-profit-navigator-demo", "supplier-scorecard",
    ]);
    await expect(page.locator("#one-deal")).toContainText(lang === "zh" ? "成效未驗證" : "unverified");
  });
}

async function checkOrder(cards, slugs) {
  await expect(cards).toHaveCount(4);
  for (const [i, slug] of slugs.entries()) {
    const link = cards.nth(i).getByRole("link");
    await expect(link).toBeVisible();
    expect(new URL(await link.getAttribute("href"), link.page().url()).pathname).toMatch(new RegExp("/" + slug + "/$"));
  }
}
