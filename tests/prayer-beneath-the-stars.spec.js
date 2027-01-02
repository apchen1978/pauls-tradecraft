import { test, expect } from "@playwright/test";
import { prayer } from "../public/music-lounge/prayer-beneath-the-stars.js";
for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`Prayer Beneath the Stars: ${lang} ${width} plays only after a tap`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.addInitScript(() => {
      window.prayerMedia = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) { window.prayerMedia.push(this); return play.apply(this, args); };
    });
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    await page.goto(`/music-lounge/?lang=${lang}#prayer-beneath-the-stars`);
    const card = page.locator("#prayer-beneath-the-stars");
    await expect(card.locator("h3")).toHaveText(lang === "zh" ? prayer.title : prayer.titleEn);
    await expect(card.locator(".room-tags a")).toHaveCount(3);
    for (const [i, href] of ["/prototype/roomverse-3d/", "/prototype/roomverse-3d/bedroom/", "/prototype/roomverse-3d/helsinki/"].entries()) {
      expect(new URL(await card.locator(".room-tags a").nth(i).getAttribute("href"), page.url()).pathname).toBe(href);
    }
    const img = card.locator(".track-cover img"); await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(i => i.complete && i.naturalWidth === 800)).toBe(true);
    expect(await page.evaluate(() => window.prayerMedia.length)).toBe(0);
    const play = card.locator(".play-button"); await play.click();
    await expect.poll(() => page.evaluate(() => window.prayerMedia.some(a => a.src.includes("prayer-beneath-the-stars.m4a") && !a.paused && a.currentTime > .15)), { timeout: 20000 }).toBe(true);
    await expect(play).toHaveAttribute("aria-pressed", "true");
    await play.click(); await expect(play).toHaveAttribute("aria-pressed", "false");
    expect(await page.evaluate(() => window.prayerMedia.every(a => a.paused))).toBe(true);
    expect(errors).toEqual([]);
  });
}
