import { expect, test } from "@playwright/test";

for (const [width, lang] of [[1440, "zh"], [390, "en"]]) test(`Before Sailing: the water stands at the peak the ledger shows, call after call · ${width} ${lang}`, async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewportSize({ width, height: 844 });
  await page.goto(`/prototype/before-sailing/?lang=${lang}`);
  const tide = page.locator("#tide"), sea = tide.locator("svg");
  const agree = async (over) => {
    const peak = (await page.locator("#ledger .pt-val").nth(1).innerText()).trim();
    await expect(sea).toHaveAttribute("aria-label", new RegExp(`${peak.replace("$", "\\$")}\\D`));
    await expect(tide).toHaveAttribute("data-over", String(over));
    await tide.scrollIntoViewIfNeeded();
    await expect(sea).toContainText(peak, { timeout: 6000 }); // it rises or falls to that figure and stays
  };
  // It follows the opening words, before the calls.
  const y = async (s) => (await page.locator(s).boundingBox()).y;
  expect(await y("#scene")).toBeLessThan(await y("#tide"));
  expect(await y("#tide")).toBeLessThan(await y("#turn"));
  await agree(true);
  await page.locator('[data-do="site"]').click(); await agree(false);
  await page.locator('[data-do="mill"]').click(); await agree(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  expect(errors).toEqual([]);
});

test("Before Sailing: with reduced motion the water is simply at its level", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/prototype/before-sailing/?lang=zh");
  await expect(page.locator("#tide svg")).toContainText("$22,200", { timeout: 1000 });
});

test("Management desk chart: marks what exceeds the cash, on a scale that fits, and only runs in when it changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [suffix, gap] of [["", "7,200"], ["-food", "7,300"]]) {
    await page.goto(`/prototype/before-sailing${suffix}/?lang=zh`);
    const chart = page.locator(".fd-chart");
    await expect(chart.locator(".fd-chart-gap")).toContainText(gap);
    await expect(chart).toContainText("$25k");
    await page.locator("#fund-apr").fill("3");
    await expect(chart).not.toHaveClass(/is-fresh/);
    await page.locator("#fund-cash").fill("30000");
    await expect(chart).toHaveClass(/is-fresh/);
    await expect(chart.locator(".fd-chart-over")).toHaveCount(0);
  }
});

test("Phone: the folded desk keeps its curve waiting until it is opened and seen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const suffix of ["", "-food"]) {
    await page.goto(`/prototype/before-sailing${suffix}/?lang=zh`);
    const chart = page.locator(".fd-chart");
    await page.waitForTimeout(600);
    await expect(chart).toHaveClass(/is-due/);
    await page.locator("#treasury > details > summary").click();
    await chart.scrollIntoViewIfNeeded();
    await expect(chart).toHaveClass(/is-fresh/);
    await expect.poll(() => chart.locator(".fd-run").first().evaluate((g) => g.getAnimations().every((a) => a.playState === "finished"))).toBe(true);
  }
});
