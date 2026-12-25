import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`LINE concierge simulation: quote, sold out, safe handoff, reset ${lang} ${width}`, async ({ page, baseURL }) => {
    const issues = [];
    page.on("pageerror", e => issues.push(e.message));
    page.on("console", m => { if (m.type() === "error") issues.push(m.text()); });
    page.on("request", r => { if (!r.url().startsWith(baseURL)) issues.push(r.url()); });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto(`/prototype/alishan-tea-concierge/?lang=${lang}`);
    const link = page.locator("#line-bot-link");
    await expect(link).toHaveAttribute("href", `line-bot/?lang=${lang}`);
    await link.click();
    await expect(page.locator("h1:visible")).toContainText(lang === "zh" ? "LINE 客服" : "LINE shop assistant");
    await expect(page.locator("html")).toHaveAttribute("data-lang", lang);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const chips = page.locator("#chips button");
    await expect(chips).toHaveCount(4);
    await chips.nth(0).click();
    await expect(page.locator("#log .shop").last()).toContainText("NT$1,760");
    await chips.nth(1).click();
    await expect(page.locator("#log .shop").last()).toContainText(lang === "zh" ? "售完" : "sold out");
    await chips.nth(2).click();
    await expect(page.locator("#notices li")).toHaveCount(1);
    await expect(page.locator("#owner-reply")).toBeEnabled();
    const count = await page.locator("#log .shop").count();
    await chips.nth(3).click();
    await expect(page.locator("#log .sys").last()).toContainText(lang === "zh" ? "沒有回應" : "stays silent");
    await expect(page.locator("#log .shop")).toHaveCount(count);
    await page.locator("#owner-reply").click();
    await expect(page.locator("#log .owner")).toHaveCount(1);
    await page.locator("#skip").click();
    await chips.nth(0).click();
    await expect(page.locator("#log .shop").last()).toContainText("NT$1,760");
    await page.locator("#reset").click();
    await expect(page.locator("#notices li")).toHaveCount(0);
    await expect(page.locator("#owner-reply")).toBeDisabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(`[data-lang-set="${lang === "zh" ? "en" : "zh"}"]`).click();
    await expect(page.locator("html")).toHaveAttribute("data-lang", lang === "zh" ? "en" : "zh");
    expect(issues).toEqual([]);
  });
}
