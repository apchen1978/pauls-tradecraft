import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const PAGE = "/ai-lab/orchestration/";
const rejected = readFileSync("public/ai-lab/orchestration/trace.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((r) => r.agent === "qa").map((r) => r.rejected ?? 0);
const lit = (page, sel) => page.locator(sel).evaluateAll((l) => l.filter((n) => Number(getComputedStyle(n).opacity) > 0.5).length);

for (const [width, lang] of [[1440, "zh"], [390, "en"], [320, "zh"]]) {
  test(`Checking desk ${width} ${lang}: plays once in view, and every scene shows the numbers in the log`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}#orch-summary-title`);
    const box = page.locator(".replay"), tab = page.locator(".replay-tabs button"), num = page.locator(".replay-tally b");
    await expect(box).toHaveAttribute("data-state", "playing");
    // The result is not given away before the desk shows it.
    await expect(tab.nth(3)).toHaveClass(/is-yet/);
    const rest = () => expect(box).toHaveAttribute("data-state", "rest", { timeout: 9000 });
    expect(rejected).toEqual([12, 7, 0]);
    for (const i of [0, 1]) {
      await tab.nth(i).click(); await rest();
      await expect(num).toHaveText(String(rejected[i]));
      expect(await lit(page, ".replay-slip")).toBe(rejected[i]);
      await expect(page.locator(".replay-say")).toContainText(String(rejected[i]));
      const desk = await page.locator(".replay-desk").boundingBox();
      for (const n of (await page.locator(".replay-slip").all()).slice(0, rejected[i])) { const r = await n.boundingBox(); expect(r.x).toBeGreaterThanOrEqual(desk.x); expect(r.x + r.width).toBeLessThanOrEqual(desk.x + desk.width); expect(r.y + r.height).toBeLessThanOrEqual(desk.y + desk.height); }
    }
    expect(await page.locator(".replay-slip.says-role").count()).toBe(0); // round two: the log gives no reason per claim
    await tab.nth(2).click(); await rest();
    await expect(num).toHaveText("0"); expect(await lit(page, ".replay-firm")).toBe(8);
    await tab.nth(3).click(); await rest();
    await expect(num).toHaveText("6"); expect(await page.locator(".replay-firm.is-in").count()).toBe(6); expect(await page.locator(".replay-firm.is-out").count()).toBe(2);
    await tab.nth(4).click(); await rest();
    await expect(num).toHaveText("0"); expect(await page.locator(".replay-firm.is-letter").count()).toBe(6);
    // The last button plays the whole story again, and skips to its end.
    await tab.last().click(); await expect(box).toHaveAttribute("data-state", "playing");
    await tab.last().click(); await rest(); await expect(box).toHaveAttribute("data-scene", "5");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test("Checking desk: waits for the first-visit guide, and stands still for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1400 });
  await page.goto(`${PAGE}?lang=zh`);
  await expect(page.locator("#orch-guide")).toBeVisible();
  await page.waitForTimeout(700);
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "waiting");
  await page.locator(".orch-guide-x").click();
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "playing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "rest");
  await expect(page.locator(".replay-again")).toBeHidden();
  await page.locator(".replay-tabs button").first().click();
  await expect(page.locator(".replay-tally b")).toHaveText("12");
});
