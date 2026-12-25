import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`Homepage buyer desk, sample handoff and company rules · ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto("/?lang=" + lang);
    await expect(page.locator(".hero-start")).toBeInViewport();
    await expect(page.locator(".hero-proof")).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}#orch-summary-title`);
    await page.locator(".hero-proof").click();
    await expect(page.locator("#orch-guide")).toBeHidden();
    await expect(page.locator("#orch-main h1")).toBeVisible();
    const summary = page.locator("#orch-summary-title");
    await expect(summary).toHaveText(lang === "zh" ? "30 秒看結論" : "The result in 30 seconds");
    await expect(summary).toBeInViewport({ ratio: 1 });
    const points = page.locator(".orch-summary li");
    await expect(points.first()).toContainText(lang === "zh" ? "買方角色證據" : "evidence of a buying role");
    await expect(points.nth(1)).toContainText("12");
    await expect(points.last()).toBeInViewport({ ratio: 1 });
    await expect.poll(() => summary.evaluate(title =>
      title.getBoundingClientRect().top - document.querySelector(".orch-top").getBoundingClientRect().bottom
    )).toBeGreaterThanOrEqual(0);
    await expect(page.locator("#orch-cards-title")).not.toBeInViewport();
    await page.goBack();
    await page.locator(".hero-start").click();
    await expect(page).toHaveURL(new URL("/prototype/trade-radar/?lang=" + lang, page.url()).href);
    await expect(page.locator("#hero h1")).toContainText("TradeRadar");
    // A first visit gets the easy view; the list is one press away.
    await expect(page.locator("#steps .ans-who strong")).toBeInViewport();
    await page.locator("#easyMore [data-view=full]").click();
    await expect(page.locator("#list .lead").first()).toBeVisible();

    // The homepage opens buyer search. The sample exercise has its own deep link.
    await page.goto("/prototype/trade-radar/?lang=" + lang + "&case=freight");
    await expect(page.locator("#rq-title")).toBeInViewport();
    await expect(page.locator(".rq-route")).toContainText("09:17 AM");
    const costs = page.locator(".rq-ledger strong");
    await expect(costs).toHaveText(["US$90", "US$50", "+US$40"]);
    await expect(page.locator(".rq-facts")).toContainText(lang === "zh" ? "採購權待核" : "Authority unknown");
    await page.locator('[data-qty="1"]').press("Enter");
    await expect(costs).toHaveText(["US$15", "US$50", "US$35"]);
    await page.locator(".rq-cta").click();
    await expect(page.locator("#rq-instruction p")).toContainText("US$15");
    await page.locator('[data-qty="2"]').click();
    await expect(costs).toHaveText(["US$30", "US$50", "US$20"]);
    await expect(page.locator("#rq-instruction p")).toContainText("US$30");
    await page.locator(".rq-evidence summary").click();
    await page.locator(".rq-field summary").click();
    await page.locator("#language").click();
    await expect(page.locator(".rq-field[open] p").first()).toBeVisible();
    await expect(page.locator(".rq-evidence[open] p").first()).toBeVisible();
    await expect(page.locator("#rq-instruction p")).toContainText(lang === "zh" ? "Approval pending" : "仍待核准");
    await page.locator("#language").click();
    await page.locator('[data-qty="6"]').click();
    await expect(costs).toHaveText(["US$90", "US$50", "+US$40"]);
    await expect(page.locator("#rq-instruction p")).toContainText("US$40");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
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
