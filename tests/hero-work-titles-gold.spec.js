import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const output = "docs/qa/hero-work-titles-gold";
const samples = [
  { name: "390x844-zh", width: 390, height: 844, lang: "zh" },
  { name: "390x844-en", width: 390, height: 844, lang: "en" },
  { name: "360x740-en", width: 360, height: 740, lang: "en" },
  { name: "1440x1000-zh", width: 1440, height: 1000, lang: "zh" },
];

for (const sample of samples) {
  test(`business decision titles keep the gold colour and preserve layout (${sample.name})`, async ({ page }) => {
    await mkdir(output, { recursive: true });
    await page.setViewportSize({ width: sample.width, height: sample.height });
    await page.goto(`/?lang=${sample.lang}&view=business`, { waitUntil: "networkidle" });
    const titles = page.locator("#one-deal .decision-card h3");
    await expect(titles).toHaveCount(4);
    await expect(page.locator('[data-testid="hero-works"]')).toHaveCount(0);
    // The one remaining rail uses the editorial gold token, not duplicate hero cards.
    await expect(titles.first()).toHaveCSS("color", "rgb(236, 203, 148)");
    await page.screenshot({ path: `${output}/after-${sample.name}.png` });
    const colors = await page.evaluate(() => ({
      titles: [...document.querySelectorAll("#one-deal .decision-card h3")].map(node => getComputedStyle(node).color),
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(colors.titles).toEqual(Array(4).fill("rgb(236, 203, 148)"));
    expect(colors.scrollWidth).toBeLessThanOrEqual(sample.width);
  });
}
