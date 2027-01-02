import { test, expect } from "@playwright/test";
import { prayer } from "../public/music-lounge/prayer-beneath-the-stars.js";
for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`Prayer Beneath the Stars: ${lang} ${width} plays only after a tap`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.addInitScript(() => {
      window.prayerSources = [];
      const start = AudioBufferSourceNode.prototype.start, stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.prayerSources.push({ node: this, startedAt: this.context.currentTime, stopped: false });
        return start.apply(this, args);
      };
      AudioBufferSourceNode.prototype.stop = function (...args) {
        const record = window.prayerSources.find(r => r.node === this); if (record) record.stopped = true;
        return stop.apply(this, args);
      };
    });
    const errors = [], recordings = []; page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => { if (r.url().includes("prayer-beneath-the-stars.m4a")) recordings.push(r.url()); });
    await page.goto(`/music-lounge/?lang=${lang}#prayer-beneath-the-stars`);
    const card = page.locator("#prayer-beneath-the-stars");
    await expect(card.locator("h3")).toHaveText(lang === "zh" ? prayer.title : prayer.titleEn);
    await expect(card.locator(".room-tags a")).toHaveCount(3);
    for (const [i, href] of ["/prototype/roomverse-3d/", "/prototype/roomverse-3d/bedroom/", "/prototype/roomverse-3d/helsinki/"].entries()) {
      expect(new URL(await card.locator(".room-tags a").nth(i).getAttribute("href"), page.url()).pathname).toBe(href);
    }
    await expect(page.locator("#recent-list .track-card").nth(1)).toHaveAttribute("id", "prayer-beneath-the-stars");
    await expect(card.locator("a.track-cover")).toHaveAttribute("href", `/gallery/?lang=${lang}#sleeve-prayer-beneath-the-stars`);
    const img = card.locator(".track-cover img"); await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(i => i.complete && i.naturalWidth === 800)).toBe(true);
    expect(recordings).toHaveLength(0);
    expect(await page.evaluate(() => window.prayerSources.length)).toBe(0);
    const play = card.locator(".play-button"); await play.click();
    await expect.poll(() => recordings.length).toBe(1);
    await expect.poll(() => page.evaluate(() => window.prayerSources.some(r => r.node.buffer?.duration >= 89.9 && r.node.buffer.duration <= 90.1 && !r.stopped && r.node.context.state === "running" && r.node.context.currentTime - r.startedAt > .15)), { timeout: 20000 }).toBe(true);
    await expect(play).toHaveAttribute("aria-pressed", "true");
    await play.click(); await expect(play).toHaveAttribute("aria-pressed", "false");
    expect(await page.evaluate(() => window.prayerSources.filter(r => r.node.buffer?.duration >= 89.9).every(r => r.stopped))).toBe(true);
    expect(errors).toEqual([]);
  });
}
