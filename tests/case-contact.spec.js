import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  test(`Case follow-up links and email copy · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
        writeText: async text => { window.copiedAddress = text; },
      } });
    });
    for (const path of ["cases/overseas-lead-discovery", "cases/commercial-decision-desk", "ai-lab/orchestration"]) {
      await page.goto(`/${path}/?lang=${lang}&guide=0`);
      const contact = page.locator('a[href$="#contact"]:visible');
      await expect(contact).toHaveAttribute("href", `/?lang=${lang}#contact`);
      await expect(page.locator("a[download]:visible").filter({hasText:/PDF/})).toHaveAttribute("href", `/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf`);
      if (path.startsWith("cases")) {
        await page.locator(`[data-set-lang="${lang === "en" ? "zh" : "en"}"]`).click();
        await expect(contact).toHaveAttribute("href", `/?lang=${lang === "en" ? "zh" : "en"}#contact`);
      }
    }
    await page.locator('a[href$="#contact"]:visible').click();
    const button = page.locator("#contact button");
    await expect(button).toBeInViewport();
    await button.press("Enter");
    const href = await page.locator('#contact a[href^="mailto:"]').getAttribute("href");
    expect(await page.evaluate(() => window.copiedAddress)).toBe(href.split("?")[0].slice(7));
    await expect(page.locator("#contact [role=status]")).not.toBeEmpty();
    expect(await page.locator("#contact").innerText()).not.toContain("@");
  });
}
