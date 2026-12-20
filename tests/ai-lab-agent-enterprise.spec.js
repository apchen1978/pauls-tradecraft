import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`AI Lab enterprise chapter: ${lang}, ${width}px, both replies remain human-reviewed`, async ({ page }) => {
      const en = lang === "en";
      await page.setViewportSize({ width, height: 850 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const entry = page.locator("#agent-enterprise-entry a:visible");
      await expect(entry).toHaveCount(1);
      await expect(entry).toHaveAttribute("href", `agent-enterprise/?lang=${lang}`);
      await entry.click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/agent-enterprise/\\?lang=${lang}$`));
      await expect(page.locator("h1")).toHaveText(en ? "How should a business hand work to an agent?" : "企業如何把工作交給 Agent？");
      await expect(page.locator("#feedback:not([hidden]), #followup:not([hidden]), #reply:not([hidden])")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      const review = page.locator('[data-choice="review"]');
      await review.focus();
      await page.keyboard.press("Enter");
      await expect(review).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#status-title")).toHaveText(en ? "Pending verification · Don’t commit" : "待查 · 先不要承諾");
      await expect(page.locator("#feedback-text")).toContainText(en ? "version numbers" : "兩份文件及版本");
      await expect(page.locator(".enterprise-draft")).toContainText(en ? "effective date" : "生效日");

      await page.locator('[data-answer="total"]').click();
      await expect(page.locator("#reply-title")).toHaveText(en ? "Minimum met. The order is not approved." : "起訂量符合，還不能接單");
      await expect(page.locator("#reply-body")).toContainText(en ? "price, capacity, and delivery" : "價格、產能和交期");
      await page.locator('[data-answer="color"]').click();
      await expect(page.locator("#reply-body")).toContainText("450");
      await expect(page.locator("#reply-title")).toContainText(en ? "Minimum not met" : "起訂量不符");

      const other = en ? "zh" : "en";
      await page.locator(`[data-lang="${other}"]`).click();
      await expect(page.locator('[data-answer="color"]')).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#reply-body")).toContainText("450");
      await expect(page.locator("#lab-return")).toHaveAttribute("href", `../?lang=${other}#agent-enterprise-entry`);

      await page.locator("#mode").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.locator("#principles summary").click();
      await expect(page.locator("#principles li")).toHaveCount(5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.locator("#reset").click();
      await expect(page.locator("#feedback:not([hidden]), #followup:not([hidden]), #reply:not([hidden])")).toHaveCount(0);
      await expect(page.locator('[data-choice="accept"]')).toBeFocused();

      // Wrong choices explain the trade-off and still route to verification.
      for (const choice of ["accept", "reject"]) {
        await page.locator(`[data-choice="${choice}"]`).click();
        await expect(page.locator(".enterprise-draft")).toBeVisible();
        await expect(page.locator("#reply")).toBeHidden();
      }
      await page.locator("#lab-return").click();
      await expect(page).toHaveURL(new RegExp(`/ai-lab/\\?lang=${other}#agent-enterprise-entry$`));
      await expect(page.locator("#agent-enterprise-entry a:visible")).toHaveCount(1);
    });
  }
}
