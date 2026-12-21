import { expect, test } from "@playwright/test";

const WELL_SAID = "https://apchen1978.github.io/well-said/codex/";

for (const lang of ["zh", "en"]) {
  test(`main nav ${lang}: More keeps the full course while the feature opens Negotiation Studio`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator('header .portfolio-links a[href*="view=lab"]')).toBeVisible();
    await page.locator('a[href*="view=english"]').click();
    const feature = page.locator("#well-said a");
    await expect(feature).toHaveAttribute("href", WELL_SAID + "negotiation.html");
    await expect(feature).toContainText("Time Out");
    await page.locator('header button[aria-controls="portfolio-destinations"]').click();
    const links = page.locator("#portfolio-destinations a");
    const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    const works = hrefs.indexOf("/?lang=" + lang + "&view=business");
    expect(works).toBeGreaterThan(-1);
    expect(hrefs.slice(works, works + 3)).toEqual(["/?lang=" + lang + "&view=business", WELL_SAID, "/?lang=" + lang + "&view=more"]);
    const english = page.locator(`#portfolio-destinations a[href="${WELL_SAID}"]`);
    await expect(english).toBeVisible();
    await expect(english).toHaveText(lang === "zh" ? "Well Said 全站" : "Well Said courses");
    await expect(english).toHaveAttribute("target", "_blank");
    await expect(english).toHaveAttribute("rel", /noopener/);
    // the desktop bar must not overflow horizontally
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test("main nav: the English entry is also in the phone menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en");
  await page.getByRole("button", { name: "Open menu" }).click();
  const english = page.locator(`header a[href="${WELL_SAID}"]`).last();
  await expect(english).toBeVisible();
  await expect(english).toHaveAttribute("target", "_blank");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
