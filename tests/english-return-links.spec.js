import { expect, test } from "@playwright/test";

const BOOKS = ["global-hub-playbook", "brand-gtm-playbook"];
for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`case pages send a reader back in the language they were reading · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const book of BOOKS) for (const [id, hash] of [["crumb-home", ""], ["cta-home", ""], ["footer-cta", "#selected-works"]]) {
      await page.goto(`/cases/${book}/?lang=${lang}`);
      await page.locator("#" + id).click();
      await expect(page).toHaveURL(new RegExp(`/\\?lang=${lang}${hash}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "zh-Hant");
    }
    // Switching the language on the page changes the way back too, and every inner link follows.
    const other = lang === "en" ? "zh" : "en";
    for (const book of BOOKS) {
      await page.goto(`/cases/${book}/?lang=${lang}`);
      await page.locator(`.lang-btn[data-lang=${other}]`).click();
      await expect(page.locator("#cta-home")).toHaveAttribute("href", `/?lang=${other}`);
      const inner = await page.locator('.proof-chip[href^="/"]').evaluateAll((l) => l.map((a) => a.getAttribute("href")));
      for (const href of inner) expect(href).toContain(`lang=${other}`);
    }
    await page.goto(`/prototype/feeling-to-room/?lang=${lang}`);
    await expect(page.locator(".wordmark")).toHaveAttribute("href", `/?lang=${lang}#showcase`);
  });

  test(`a case page with both languages opens at the one in its address · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const slug of ["how-i-run-ai-agents", "one-send"]) {
      await page.goto(`/cases/${slug}/?lang=${lang}`);
      const english = page.locator("#en");
      if (lang === "en") await expect.poll(() => english.evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().top)))).toBeLessThan(80);
      else expect(await page.evaluate(() => scrollY)).toBe(0);
    }
  });
}
