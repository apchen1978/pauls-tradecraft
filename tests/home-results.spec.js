import { expect, test } from "@playwright/test";
import { limit, model } from "../public/prototype/before-sailing/economics.js";

// The homepage states results. Each one is worked out again here, so a change in a work cannot leave an old number behind.
const plain = async (locator) => (await locator.innerText()).replaceAll("\u200b", "");

test("Before Sailing: the order earns, and the cash falls short", async ({ page }) => {
  const first = model({ calls: [], price: 1150, split: false, credit: false });
  await page.goto("/?lang=zh");
  await expect(page.locator("#before-sailing dd")).toHaveText([`US$${first.net.toLocaleString("en-US")}`, `US$${(first.peak - limit).toLocaleString("en-US")}`]);
});

test("TradeRadar: one term changes how many fit and whom to ask", async ({ page }) => {
  await page.goto("/?lang=zh");
  await expect(page.locator("#trade-radar dd")).toHaveText(["符合 4 → 3 家", "經銷網 → 飯店專案"]);
  await page.goto("/prototype/trade-radar/?lang=zh&view=full");
  const top = page.locator("#list .lead").first();
  await expect(top).toContainText("經銷網");
  await page.locator("#wallWidth").selectOption("106");
  await expect(page.locator("#steps .ans-fit b")).toHaveText("4 → 3");
  await expect(top).toContainText("飯店專案");
});

test("TradeRadar Station: ten percent more cost turns the sample order into a loss", async ({ page }) => {
  await page.goto("/?lang=zh");
  expect(await plain(page.locator('#four-decisions a[href*="trade-station"]'))).toContain("成本多 10% → 賺 US$140 變成虧 US$6");
  await page.goto("/prototype/trade-station/?lang=zh");
  await page.getByText("試算一次").first().click();
  await expect(page.locator("body")).toContainText("US$140.00");
  await expect(page.locator("body")).toContainText("−US$6.00");
});

for (const lang of ["zh", "en"]) for (const width of [320, 390, 1440]) {
  test(`every tool shows its result, nothing spills · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?lang=" + lang);
    const results = page.locator("#four-decisions .home-result");
    await expect(results).toHaveCount(5);
    for (const r of await results.all()) await expect(r).toBeVisible();
    await expect(page.locator(".home-results")).toHaveCount(2);
    expect(await page.locator(".home-results dd, .home-result span").evaluateAll((l) => l.every((e) => e.scrollWidth <= Math.max(e.clientWidth, e.offsetWidth) + 1))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
