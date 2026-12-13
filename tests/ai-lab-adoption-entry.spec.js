import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { PART_THREE } from "../public/ai-lab/adoption.js";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Adoption entry ${lang} ${width}px: AI Lab cover banner, Part III art and homepage card`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      const copy = PART_THREE[lang];

      // AI Lab cover: the banner sits just above the decision-maker routes and leads into Part III
      await page.goto(`/ai-lab/?lang=${lang}`);
      const banner = page.locator("#adopt-entry");
      await expect(banner).toHaveCount(1);
      await expect(banner.locator("h2")).toHaveText(copy.entry.title);
      await expect(banner.locator("#adopt-entry-kicker")).toHaveText(copy.entry.kicker);
      await expect(banner.locator("#adopt-entry-cta")).toHaveText(copy.entry.cta);
      await expect(banner.locator("#adopt-entry-cta")).toHaveAttribute("href", "#part3");
      await expect(banner.locator("#adopt-entry-run")).toHaveText(copy.entry.run);
      await expect(banner.locator("#adopt-entry-run")).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}`);
      await expect(banner.evaluate((node) => node.nextElementSibling?.classList.contains("hero-navigation"))).resolves.toBe(true);
      await banner.scrollIntoViewIfNeeded();
      await expect.poll(() => banner.locator("img").evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
      const ctaHeight = (await banner.locator("#adopt-entry-cta").boundingBox()).height;
      expect(ctaHeight).toBeGreaterThanOrEqual(44);
      await banner.locator("#adopt-entry-cta").click();
      await expect(page).toHaveURL(/#part3$/);

      // Part III header: the picture has real alt text and a caption, and loads
      await page.locator("#p3-art-img").scrollIntoViewIfNeeded();
      await expect(page.locator("#p3-art-img")).toHaveAttribute("alt", copy.art.alt);
      await expect(page.locator("#p3-art-cap")).toHaveText(copy.art.caption);
      await expect.poll(() => page.locator("#p3-art-img").evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
      expect((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))).toBeLessThanOrEqual(0);

      // portfolio homepage: the AI Lab card carries a second, company-level entry
      await page.goto(`/?lang=${lang}#ai-lab`);
      const card = page.locator(".ai-lab-adopt");
      await expect(card).toHaveCount(1);
      await card.scrollIntoViewIfNeeded();
      await expect(card.getByRole("link").first()).toHaveAttribute("href", `/ai-lab/?lang=${lang}#part3`);
      await expect(card.getByRole("link").last()).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}`);
      await expect.poll(() => card.locator("img").evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
      await expect(card.locator("img")).toHaveAttribute("alt", /.+/);
      expect((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("Adoption art: a light, self-contained SVG with a described meaning and a reduced-motion rule", () => {
  const svg = readFileSync(join(process.cwd(), "public", "ai-lab", "adoption-art.svg"), "utf8");
  expect(svg).toMatch(/<title id="t">/);
  expect(svg).toMatch(/<desc id="d">/);
  expect(svg).toMatch(/prefers-reduced-motion:reduce/);
  expect(svg).not.toMatch(/<script|href="http|xlink:href|<image/i);
  expect(Buffer.byteLength(svg)).toBeLessThan(40 * 1024);
});
