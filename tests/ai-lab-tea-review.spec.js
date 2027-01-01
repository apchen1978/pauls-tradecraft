import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  test(`Tea review · ${lang} · add order lines but keep alternatives separate`, async ({ page }) => {
    await page.goto(`/ai-lab/tea-review/?lang=${lang}`);
    await page.locator("#cases button").nth(2).click();
    await page.locator("#review").click();
    const choices = page.locator("#choices button");
    const result = page.locator("#verdict");
    const approval = lang === "zh" ? "先交負責人核價" : "Refer for price approval";
    const clarify = lang === "zh" ? "客服可繼續確認需求" : "Staff can clarify the request";
    for (const index of [0, 1, 2, 3, 4]) {
      await choices.nth(index).click();
      await expect(result).toHaveText([2, 4].includes(index) ? clarify : approval);
      await expect(page.locator("#why")).toContainText(["10.5", "10.5", "10", "12", "6"][index]);
    }
    await page.locator("#" + (lang === "zh" ? "en" : "zh")).click();
    await expect(choices.nth(4)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#safe")).not.toContainText("12");
    await page.locator("#reset").click();
    await expect(result).toBeHidden();
  });
}

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`LINE field test · ${lang} · ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const entry = page.locator(`#line-pilot-entry [data-entry-lang="${lang}"]`);
      await expect(entry).toBeVisible();
      await entry.click();
      await expect(page).toHaveURL(/tea-review\/\?lang=(zh|en)&from=line-pilot#line-pilot$/);
      await expect(page.locator("#pilotTitle")).toBeVisible();
      await expect(page.locator("#pilotAnswer")).toContainText("NT$1,760");
      await expect(page.locator("#pilotChecks li")).toHaveCount(4);
      await expect(page.locator("#pilotBoundary")).toContainText(lang === "zh" ? "已關閉 Webhook" : "webhook was disabled");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.locator("#pilotDemo").click();
      await expect(page).toHaveURL(/#reviewTitle$/);
      await page.locator("#cases button").nth(2).click();
      await page.locator("#review").click();
      await expect(page.locator("#verdict")).toBeVisible();
      await page.locator("#" + (lang === "zh" ? "en" : "zh")).click();
      await expect(page.locator("#pilotTitle")).toContainText(lang === "zh" ? "LINE handoff" : "真人接手");
      await page.locator("#back").click();
      await expect(page).toHaveURL(/#line-pilot-entry$/);
    });
  }
}
