import { expect, test } from "@playwright/test";

const WELL_SAID = "https://apchen1978.github.io/well-said/codex/";

for (const lang of ["zh", "en"]) {
  test(`main nav ${lang}: an English entry sits right after Trade Notes and opens Well Said in a new tab`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    const links = page.locator("header nav a");
    const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    const trade = hrefs.indexOf("#trade-notes");
    expect(trade).toBeGreaterThan(-1);
    expect(hrefs[trade + 1]).toBe(WELL_SAID);
    const english = page.locator(`header nav a[href="${WELL_SAID}"]`).first();
    await expect(english).toHaveText(lang === "zh" ? "英文學習" : "English Learning");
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
