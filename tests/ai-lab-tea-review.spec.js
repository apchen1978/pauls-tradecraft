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
