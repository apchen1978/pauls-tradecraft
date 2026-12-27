import { test, expect } from "@playwright/test";
import { TRACKS, COPY } from "../public/music-lounge/tracks.js";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test("Lights at the Landing opens silently and plays " + lang + " " + width, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 844 });
      const hits = [], errors = [];
      page.on("request", r => { if (new URL(r.url()).pathname.endsWith(".m4a")) hits.push(r.url()); });
      page.on("pageerror", e => errors.push(e.message));
      await page.goto("/music-lounge/?lang=" + lang + "#lights-at-the-landing");
      const card = page.locator("#lights-at-the-landing");
      await expect(page.locator(".track-card")).toHaveCount(TRACKS.length - 3); // three other takes sit inside their track's card
      expect(TRACKS.length).toBe(23);
      await expect(card.getByRole("heading")).toHaveText(TRACKS.find(t => t.id === "lights-at-the-landing").title[lang]);
      await expect(page.locator("#recent-list .track-card").nth(1)).toHaveAttribute("id", "lights-at-the-landing");
      await expect.poll(() => card.locator("img").evaluate(i => i.complete && i.naturalWidth)).toBe(800);
      await card.screenshot({ path: testInfo.outputPath("cover-and-player.png") });
      expect(hits).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith("/lights-at-the-landing.m4a"));
      await card.locator(".play-button").click();
      expect((await response).ok()).toBe(true);
      await expect(page.locator("#player-status")).toHaveText(COPY[lang].playing);
      await expect(card.locator(".play-button")).toHaveAttribute("aria-pressed", "true");
      expect(hits).toHaveLength(1);
      await card.locator(".play-button").click();
      await expect(card.locator(".play-button")).toHaveAttribute("aria-pressed", "false");
      expect(errors).toEqual([]);
    });
  }
}

