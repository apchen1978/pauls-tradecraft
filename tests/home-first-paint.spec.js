import { expect, test } from "@playwright/test";

const appModule = /\/mount(?:-[\w-]+)?\.jsx?(?:\?|$)/;

for (const lang of ["zh", "en"]) {
  test(`first paint ${lang}: real links before React, same layout and focus after mount`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let release;
    const hold = new Promise(resolve => { release = resolve; });
    await page.route(appModule, async route => {
      await hold;
      await route.continue();
    });
    const action = page.locator(".hero-start");
    const proof = page.locator(".hero-proof");
    let top;
    try {
      await page.goto("/?lang=" + lang, { waitUntil: "commit" });
      await expect(action).toBeInViewport({ ratio: 1 });
      await expect(action).toHaveAttribute("href", `/prototype/trade-radar/?lang=${lang}`);
      await expect(proof).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}#orch-summary-title`);
      await expect(page.locator("#four-decisions")).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      const mark = await page.locator(".portfolio-brand svg").boundingBox();
      const name = await page.locator(".portfolio-brand span").boundingBox();
      expect(mark.x + mark.width).toBeLessThanOrEqual(name.x);
      await action.focus();
      top = (await action.boundingBox()).y;
    } finally {
      release();
    }
    await expect(page.locator("#four-decisions")).toBeAttached();
    await expect(action).toBeFocused();
    expect(Math.abs((await action.boundingBox()).y - top)).toBeLessThanOrEqual(1);
    await expect(page.locator(".hero-start")).toHaveCount(1);
    await expect(page.locator(".trade-compass").first()).toBeVisible();
  });

  test(`first paint ${lang}: TradeRadar opens even if the main application fails`, async ({ page }) => {
    await page.route(appModule, route => route.abort());
    await page.goto("/?lang=" + lang);
    await expect(page.getByRole("button", { name: /重新載入作品集|Reload the portfolio/ })).toBeVisible();
    await page.locator(".hero-start").click();
    await expect(page).toHaveURL(new RegExp("/prototype/trade-radar/\\?lang=" + lang));
    await expect(page.locator("#hero h1")).toContainText("TradeRadar");
  });
}

test("a collection bookmark never displays the homepage while loading", async ({ page }) => {
  await page.route(appModule, route => route.abort());
  await page.goto("/?lang=en&view=arts#showcase-gallery");
  await expect(page.getByRole("button", { name: "Reload the portfolio" })).toBeVisible();
  await expect(page.locator(".hero-start")).toHaveCount(0);
});
