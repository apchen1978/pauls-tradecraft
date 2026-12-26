import { test, expect } from "@playwright/test";
import { TRACKS } from "../public/music-lounge/tracks.js";

const routeOrder = ["bund-swing", "late-night-game", "adagio", "afternoon-alley", "first-train"];
const titles = [
  ["十里洋場", "The Bund Swing"],
  ["夜戰", "Late-Night Game"],
  ["慢板", "Adagio"],
  ["午後弄堂", "Afternoon Alley"],
  ["雨霽首班車", "First Train After Rain"],
];

for (const width of [390, 1440]) {
  for (const lang of ["zh", "en"]) {
    test(`MG music brings the visitor to the matching Lounge release (${lang}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const [i, id] of routeOrder.entries()) {
        await page.goto(`/mg-mini-demo/?lang=${lang}`);
        for (let j = 0; j < i; j++) await page.locator("#btnMusicNext").click();
        const link = page.locator("#musicFull");
        await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", id);
        await expect(page.locator("#musicTrack")).toContainText(titles[i][lang === "zh" ? 0 : 1]);
        if (id === "first-train") await expect(page.locator("#musicNew")).toBeVisible();
        else await expect(page.locator("#musicNew")).toBeHidden();
        await expect(link).toHaveText(lang === "zh"
          ? `在 Music Lounge 聽《${titles[i][0]}》`
          : `Find ${titles[i][1]} in the Music Lounge`);
        await expect(link).toHaveAttribute("href", `/music-lounge/?lang=${lang}#${id}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
        await link.click();
        await expect(page).toHaveURL(new RegExp(`/music-lounge/\\?lang=${lang}#${id}$`));
        const card = page.locator(`#${id}.track-card`);
        await expect(card).toBeInViewport();
        await expect(card.locator("h3")).toHaveText(titles[i][lang === "zh" ? 0 : 1]);
        await expect(page.locator("#player-title")).toHaveText(titles[i][lang === "zh" ? 0 : 1]);
        const cover = TRACKS.find(track => track.id === id).cover;
        await expect.poll(() => page.locator("#player-thumb").getAttribute("style")).toContain(cover);
        await expect(page.locator("#player-kicker")).toHaveText(lang === "zh" ? "待播放" : "Ready to play");
        await expect(page.locator(".track-card.is-live")).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
        const switched = lang === "zh" ? "en" : "zh";
        await page.locator(`.languages a[lang="${switched === "en" ? "en" : "zh-Hant"}"]`).click();
        await expect(page).toHaveURL(new RegExp(`/music-lounge/\\?lang=${switched}#${id}$`));
        await expect(page.locator("#player-title")).toHaveText(titles[i][switched === "zh" ? 0 : 1]);
        await expect(page.locator(`#${id}.track-card`)).toBeInViewport();
        await expect(page.locator(".track-card.is-live")).toHaveCount(0);
      }
    });
  }
}

test("Lounge deep links remain ready until manual playback, and other hashes keep their existing scroll behavior", async ({ page }) => {
  await page.goto("/music-lounge/?lang=en#adagio");
  await expect(page.locator(".track-card")).toHaveCount(TRACKS.length - 3); // three other takes sit inside their track's card
  expect(await page.locator("[id]").evaluateAll(nodes => nodes.length === new Set(nodes.map(node => node.id)).size)).toBe(true);
  await expect(page.locator("#adagio .painting-link")).toHaveAttribute("href", "/gallery/?lang=en#shanghai-slowly");
  await expect(page.locator("#player-kicker")).toHaveText("Ready to play");
  await page.locator("#player-pause").click();
  await expect(page.locator("#adagio .play-button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#player-stop")).toBeVisible({ timeout: 45000 });
  await page.locator("#player-stop").click();
  await expect(page.locator("#player-kicker")).toHaveText("Ready to play");
  await page.goto("/music-lounge/?lang=en#not-a-track");
  await expect(page.locator("#player-title")).toHaveText("Adagio");
  await page.reload();
  await expect(page.locator("#player-title")).toHaveText("Series Night");
  await page.locator('.languages a[lang="zh-Hant"]').click();
  await expect(page).toHaveURL(/lang=zh#not-a-track$/);
  await expect(page.locator(".track-card.is-live")).toHaveCount(0);
});
