import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`From homepage to a handoff and company rules · ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto("/?lang=" + lang);
    await expect(page.locator(".hero-start")).toBeInViewport();
    await expect(page.locator(".hero-proof")).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}#orch-cards-title`);
    await page.locator(".hero-proof").click();
    await expect(page.locator("#orch-cards-title")).toBeInViewport();
    await page.goBack();
    await page.locator(".hero-start").click();
    const advance = key => page.locator(`#firstOrder [data-day="${key}"]`).click();
    await advance("brief");
    await advance("verify");
    await advance("decline");
    const exercise = page.locator("#handoff-check");
    await expect(exercise).toHaveCount(0);
    await advance("back");
    await advance("verify");
    await advance("accept");
    const controls = exercise.getByRole("button");
    const answer = exercise.locator("[data-answer]:visible");
    await expect(answer).toContainText("US$0");
    const handoff = page.locator("#firstOrder textarea");
    await handoff.fill("Edited brief");
    for (const [i, amount] of [[0, "US$50"], [2, "US$15"], [1, "US$0"]]) {
      await controls.nth(i).press("Enter");
      await expect(controls.nth(i)).toHaveAttribute("aria-pressed", "true");
      await expect(answer).toHaveCount(1);
      await expect(answer).toContainText(amount);
      await expect(handoff).toHaveValue("Edited brief");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await advance("reset");
    await expect(exercise).toHaveCount(0);
    await page.goto("/ai-lab/?lang=" + lang);
    await expect(page.locator("#team-paths")).toHaveCount(1);
    const routes = page.locator("#team-paths a");
    await expect(routes).toHaveCount(3);
    await expect(routes.last()).toHaveAttribute("href", `/prototype/trade-radar/?lang=${lang}&case=day`);
    await routes.first().click();
    await expect(page.locator("#c21-title")).toBeInViewport();
    await routes.nth(1).click();
    await expect(page.locator("#c25-title")).toBeInViewport();
    await expect(page.locator("#partner-case")).toContainText("US$50");
    expect(errors).toEqual([]);
  });
}
