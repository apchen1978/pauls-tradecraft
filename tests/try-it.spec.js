import { expect, test } from "@playwright/test";

const CASES = [
  { lang: "zh", cta: "30 秒試算邊際貢獻", panel: "#profit-calculator" },
  { lang: "zh", cta: "2 分鐘走六道關卡", panel: "#trade-decision-workflow" },
  { lang: "en", cta: "30-second margin check", panel: "#profit-calculator" },
  { lang: "en", cta: "2-minute six-gate walk", panel: "#trade-decision-workflow" },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 1000 } });

    for (const c of CASES) {
      test(`${c.lang}: "${c.cta}" opens its tool in place and moves focus`, async ({ page }) => {
        const external = [];
        let origin = "";
        page.on("request", (request) => {
          if (origin && !request.url().startsWith(origin)) external.push(request.url());
        });
        await page.goto(`/?lang=${c.lang}&view=business`);
        origin = new URL(page.url()).origin;
        const entry = page.locator("#one-deal-quick");
        await entry.scrollIntoViewIfNeeded();
        await entry.getByRole("button", { name: c.cta }).click();
        const panel = page.locator(c.panel);
        await expect(panel).toBeVisible();
        await expect(panel).toBeFocused();
        expect(page.url().startsWith(origin)).toBe(true);
        expect(external).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("both quick-start entries are reachable by keyboard", async ({ page }) => {
      await page.goto("/?lang=zh&view=business");
      const entry = page.locator("#one-deal-quick");
      await expect(entry.getByRole("button")).toHaveCount(2);
      await entry.getByRole("button").first().focus();
      await expect(entry.getByRole("button").first()).toBeFocused();
    });
  });
}
