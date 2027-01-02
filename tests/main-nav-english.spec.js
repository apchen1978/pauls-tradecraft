import { expect, test } from "@playwright/test";

const WELL_SAID = "https://apchen1978.github.io/well-said/codex/";

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test.describe(`main nav ${lang} at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 });

    test("Well Said opens the localized collection with City Journeys and both original external links", async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      const path = `/?lang=${lang}&view=english`;
      await expect(page.locator('#explore-work a[href*="view=english"]')).toHaveAttribute("href", path);
      if (width === 1440) await expect(page.locator('header .portfolio-links a[href*="view=lab"]')).toBeVisible();
      await page.locator(".portfolio-menu button").click();
      const menu = page.locator("#portfolio-destinations");
      const link = menu.getByRole("link", { name: "Well Said", exact: true });
      await expect(link).toHaveAttribute("href", path);
      const views = await menu.locator('a[href*="view="]:visible').evaluateAll(nodes =>
        nodes.map(a => new URL(a.href).searchParams.get("view")));
      expect(views.slice(-5)).toEqual(["business", "english", "arts", "more", "more"]);
      await expect(menu.locator(`a[href="/?lang=${lang}&view=more#garage-branch-light-tech"]`)).toHaveCount(1);
      await link.click();
      await expect(page).toHaveURL(path);
      await expect(menu).toBeHidden();
      const feature = page.locator("#well-said");
      const links = feature.getByRole("link");
      await expect(links).toHaveCount(3);
      await expect(links.nth(0)).toHaveAttribute("href", WELL_SAID + "#explore");
      await expect(links.nth(0)).toContainText("City Journeys");
      await expect(links.nth(1)).toHaveAttribute("href", WELL_SAID);
      await expect(links.nth(1)).toContainText(lang === "en" ? "Full learning site" : "完整英文學習站");
      await expect(links.nth(2)).toHaveAttribute("href", WELL_SAID + "negotiation.html");
      await expect(links.nth(2)).toContainText(lang === "en" ? "Negotiation Studio" : "談判實戰室");
      await expect(feature).toContainText("Time Out");
      if (lang === "en") await expect(feature).toContainText("Chinese interface");
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
      const [learn, negotiate] = await links.evaluateAll(nodes => nodes.slice(1).map(a => a.getBoundingClientRect().toJSON()));
      expect(learn.top).toBe(negotiate.top);
      expect(learn.right).toBeLessThan(negotiate.left);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.goBack();
      await expect(page.locator(".hero-start")).toBeVisible();
    });

    test("Contact Paul works from home and collections", async ({ page }) => {
      for (const view of ["", "&view=lab"]) {
        await page.goto(`/?lang=${lang}${view}`);
        const trigger = page.locator(".portfolio-menu button");
        const link = page.locator('#portfolio-destinations a[href$="#contact"]');
        if (width === 390) await trigger.tap();
        else await trigger.press("Enter");
        await expect(link).toBeInViewport();
        await expect(link).toHaveAccessibleName(lang === "zh" ? "聯絡 Paul" : "Contact Paul");
        if (width === 390) await link.tap();
        else await link.press("Enter");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(page).toHaveURL(`/?lang=${lang}#contact`);
        await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
      }
    });
  });
}
