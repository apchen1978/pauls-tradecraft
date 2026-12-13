import { expect, test } from "@playwright/test";

// The long "delivery flow / demand validation / supporting capabilities" block starts folded on a phone and open on a larger screen.
for (const lang of ["zh", "en"]) {
  test(`capabilities detail ${lang}: folded on a phone, one tap opens it, nothing overflows`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/?lang=${lang}#capabilities`, { waitUntil: "networkidle" });
    const detail = page.locator("#capabilities details").first();
    await detail.scrollIntoViewIfNeeded();
    await expect(detail).not.toHaveAttribute("open", "");
    const folded = await page.evaluate(() => document.documentElement.scrollHeight);
    // the summary says what is inside and is a real touch target
    const box = await detail.locator("summary").boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    await detail.locator("summary").click();
    await expect(detail).toHaveAttribute("open", "");
    await expect(detail.locator("h3").first()).toBeVisible();
    const opened = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(opened - folded, "opening adds the detail back").toBeGreaterThan(2500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // folding again works
    await detail.locator("summary").click();
    await expect(detail).not.toHaveAttribute("open", "");
  });

  test(`capabilities detail ${lang}: open by default on a desktop screen`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}#capabilities`, { waitUntil: "networkidle" });
    await expect(page.locator("#capabilities details").first()).toHaveAttribute("open", "");
  });
}
