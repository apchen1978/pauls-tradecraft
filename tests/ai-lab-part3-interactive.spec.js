import { expect, test } from "@playwright/test";

const PAGE = "/ai-lab/";

for (const lang of ["zh", "en"]) {
  test(`Part III ${lang}: opener buttons, scope zones, hand-off simulation and flywheel are real controls`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}`);

    // jump buttons and replay
    const jumps = page.locator("#p3-jump a");
    await expect(jumps).toHaveCount(4);
    for (const [i, id] of ["c20", "c21", "c22", "c23"].entries()) await expect(jumps.nth(i)).toHaveAttribute("href", `#${id}`);
    await expect(page.locator("#p3-replay")).toBeVisible();
    await page.locator("#p3-replay").click();
    await expect(page.locator("#p3-art-stage")).toHaveClass(/is-sweeping/);

    // scope zones: real buttons, one pressed at a time, guide with a link for the two outside zones
    const zones = page.locator("#p3-scope button.p3-zone");
    await expect(zones).toHaveCount(3);
    const zone = (key) => page.locator(`#p3-scope button[data-zone="${key}"]`);
    await zone("top").click();
    await expect(zone("top")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#p3-scope .p3-scope-guide a")).toHaveAttribute("href", "#c18");
    await zone("right").click();
    await expect(zone("top")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#p3-scope .p3-scope-guide a")).toHaveAttribute("href", "#adopt");
    await zone("in").click();
    await expect(page.locator("#p3-scope .p3-scope-guide a")).toHaveCount(0);

    // chapter 21 simulation
    await page.locator("#p3-sim-btn").scrollIntoViewIfNeeded();
    await page.locator("#p3-sim-btn").click();
    await expect(page.locator("#c20 .p3-chain-a .p3-node.is-stuck").first()).toBeVisible({ timeout: 6000 });
    await expect(page.locator("#c20 .p3-chain-b .p3-gate.is-checked")).toHaveCount(2, { timeout: 12000 });
    await expect(page.locator("#p3-sim-status")).not.toHaveText("");
    // language switch in the middle of nothing running must leave the page working
    await page.locator("#p3-sim-btn").click();
    await expect(page.locator("#c20 .is-checked, #c20 .is-stuck, #c20 .is-active")).toHaveCount(0);

    // chapter 23 flywheel: tabbable, pin by keyboard, unpin
    const items = page.locator("#c22 .p3-wheel-item");
    await expect(items).toHaveCount(6);
    await items.nth(2).focus();
    await page.keyboard.press("Enter");
    await expect(items.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(items.nth(2)).toHaveClass(/is-active/);
    await expect(page.locator("#c22 .p3-wheel-detail")).not.toBeEmpty();
    await page.keyboard.press("Enter");
    await expect(items.nth(2)).toHaveAttribute("aria-pressed", "false");

    // no horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("Part III: reduced motion shows everything at once and does not sweep or rotate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${PAGE}?lang=en`);
  await expect(page.locator("#p3-art-stage")).not.toHaveClass(/is-sweeping/);
  await expect(page.locator(".p3-reveal-el")).toHaveCount(0);
  await page.locator("#p3-sim-btn").click();
  await expect(page.locator("#c20 .p3-chain-b .p3-gate.is-checked")).toHaveCount(2);
  const before = await page.locator("#c22 .p3-wheel-item.is-active").count();
  await page.waitForTimeout(3200);
  expect(await page.locator("#c22 .p3-wheel-item.is-active").count()).toBe(before);
});

test("Part III: switching language rebuilds the controls without stacking timers", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#p3-sim-btn").click();
  await page.evaluate(() => document.documentElement.setAttribute("lang", "en"));
  await expect(page.locator("#p3-sim-btn")).toContainText("Simulate");
  await expect(page.locator("#c20 .is-checked, #c20 .is-stuck, #c20 .is-active")).toHaveCount(0);
  await expect(page.locator("#p3-jump a").first()).toContainText("Person to company");
  await expect(page.locator("#p3-scope button.p3-zone")).toHaveCount(3);
});
