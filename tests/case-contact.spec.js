import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  test(`Case follow-up links and email copy · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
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
    // Contact is one email action; the address itself is never printed on the page.
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
    expect(await page.locator("#contact").innerText()).not.toContain("@");
  });
}
