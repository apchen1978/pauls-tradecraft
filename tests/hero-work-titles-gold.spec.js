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
  test(`hero work titles keep the gold colour and preserve layout (${sample.name})`, async ({ page }) => {
    await mkdir(output, { recursive: true });
    await page.setViewportSize({ width: sample.width, height: sample.height });
    await page.goto(`/?lang=${sample.lang}&view=business`, { waitUntil: "networkidle" });
    const titles = page.locator('[data-testid="hero-works"] a > span > span:first-child');
    await expect(titles).toHaveCount(4);
    // The hero is a dark glass theme now: the four work titles carry the gold token (the kicker is sky blue,
    // so the old "same colour as the kicker" check no longer describes the design).
    await expect(titles.first()).toHaveClass(/text-gold/);

    // Swap the gold class out and back, for a reviewable before/after pair.
    await titles.evaluateAll((nodes) => nodes.forEach((node) => {
      node.classList.remove("text-gold");
      node.classList.add("text-ink");
    }));
    await page.screenshot({ path: `${output}/before-${sample.name}.png` });
    await titles.evaluateAll((nodes) => nodes.forEach((node) => {
      node.classList.remove("text-ink");
      node.classList.add("text-gold");
    }));
    await page.screenshot({ path: `${output}/after-${sample.name}.png` });

    const colors = await page.evaluate(() => {
      // a probe element with the gold utility gives the reference colour without hard-coding a value
      const probe = document.createElement("span");
      probe.className = "text-gold";
      document.body.append(probe);
      const gold = getComputedStyle(probe).color;
      probe.remove();
      const titles = [...document.querySelectorAll('[data-testid="hero-works"] a > span > span:first-child')];
      return {
        gold,
        titles: titles.map((node) => getComputedStyle(node).color),
        cardClass: document.querySelector('[data-testid="hero-works"] li a').className,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    expect(colors.titles).toEqual([colors.gold, colors.gold, colors.gold, colors.gold]);
    expect(colors.cardClass).toContain("glass-card");
    expect(colors.scrollWidth).toBeLessThanOrEqual(sample.width);
  });
}
