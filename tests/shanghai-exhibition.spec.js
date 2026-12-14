import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Shanghai exhibition · ${lang} · ${width} · painting, Adagio and café`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const other = lang === "zh" ? "en" : "zh";
      const loaded = [];
      page.on("request", req => {
        if (/\/cafe\.js\?|\/audio\/room04-track-/.test(req.url())) loaded.push(req.url());
      });
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return /webgl/.test(type) ? null : get.call(this, type, ...args);
        };
      });
      await page.goto("/?lang=" + lang);
      await page.locator("#top .hero-zone-action--arts:visible").click();
      const art = page.locator("#shanghai-art");
      await expect(art).toBeInViewport();
      await expect.poll(() => art.locator("img").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      await art.click();
      await page.locator("#viewer-track").click();
      await expect(page.locator("#adagio")).toBeInViewport();
      // The persistent player should cue the painting's track without starting it.
      await expect(page.locator("#player-bar")).toBeVisible();
      await expect(page.locator("#player-title")).toHaveText(lang === "en" ? "Adagio" : "慢板");
      await expect(page.locator("#player-pause")).toHaveAccessibleName(lang === "en" ? "Play: Adagio" : "播放: 慢板");
      await expect(page.locator("#player-stop")).toBeHidden();
      await page.locator(`.languages a[href*="lang=${other}"]`).click();
      await expect(page).toHaveURL(`/music-lounge/?lang=${other}#adagio`);
      await page.locator("#adagio .painting-link").click();
      await expect(page).toHaveURL(`/gallery/?lang=${other}#shanghai-slowly`);
      await page.locator(`.languages a[href*="lang=${lang}"]`).click();
      await expect(art).toBeInViewport();
      await page.locator("#shanghai-track").click();
      await expect(page).toHaveURL(`/music-lounge/?lang=${lang}#adagio`);
      await page.locator("#adagio .notes summary").click();
      await page.locator("#adagio .room-tags a").click();
      await expect(page).toHaveURL(`/prototype/roomverse-3d/cafe/?lang=${lang}`);
      await page.locator("#streetArt").click();
      await expect(page).toHaveURL(`/gallery/?lang=${lang}#shanghai-slowly`);
      await expect(art).toBeInViewport();
      expect(loaded).toEqual([]);
    });
  }
}
