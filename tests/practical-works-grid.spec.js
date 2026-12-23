import { expect, test } from "@playwright/test";

const slugs = ["quote-builder", "group-buy-catalog", "booking-reminders", "repeat-customers"];
const near = (a, b) => expect(Math.abs(a - b)).toBeLessThan(2);

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`AI Lab practical work cards stay balanced and usable in ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const entry = `/?lang=${lang}&view=lab`;
      await page.goto(entry);
      const featured = page.locator("#practical-featured li > a");
      await expect(featured).toHaveCount(2);
      await expect(featured.nth(0)).toHaveAttribute("href", "https://apchen1978.github.io/mori-soft-furnishing-v2/");
      await expect(featured.nth(1)).toHaveAttribute("href", `/prototype/alishan-tea-concierge/?lang=${lang}`);
      const cards = page.locator("#practical-works li > article");
      await expect(cards).toHaveCount(4);
      await cards.first().scrollIntoViewIfNeeded();
      const boxes = await cards.evaluateAll(items => items.map(el => {
        const box = el.getBoundingClientRect();
        const art = el.querySelector("img").getBoundingClientRect();
        const cta = el.querySelector(".tap-target").getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height, artWidth: art.width, artHeight: art.height, ctaY: cta.y };
      }));
      for (const box of boxes) {
        near(box.width, boxes[0].width);
        near(box.artWidth, boxes[0].artWidth);
        near(box.artHeight, boxes[0].artHeight);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      if (width === 1440) {
        near(boxes[0].y, boxes[1].y);
        near(boxes[2].y, boxes[3].y);
        near(boxes[0].x, boxes[2].x);
        near(boxes[1].x, boxes[3].x);
        expect(boxes[1].x).toBeGreaterThan(boxes[0].x + boxes[0].width);
        expect(boxes[2].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
        for (const box of boxes) near(box.height, boxes[0].height);
        near(boxes[0].ctaY, boxes[1].ctaY);
        near(boxes[2].ctaY, boxes[3].ctaY);
      } else {
        for (let i = 1; i < boxes.length; i++) {
          near(boxes[i].x, boxes[0].x);
          expect(boxes[i].y).toBeGreaterThan(boxes[i - 1].y + boxes[i - 1].height);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const slug of slugs) {
        const item = page.locator(`#practical-${slug}`);
        const expected = `/prototype/${slug}/?lang=${lang}`;
        await expect(item.locator("a")).toHaveCount(3);
        for (const link of await item.locator("a").all()) await expect(link).toHaveAttribute("href", expected);
        await item.locator(".tap-target").click();
        await expect(page).toHaveURL(new RegExp(`/prototype/${slug}/\\?lang=${lang}$`));
        await page.goto(entry);
      }
    });
  }
}
