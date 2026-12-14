import { expect, test } from "@playwright/test";

// The 35-second Human x AI story (Paul 2026-12-07). It must stay light: no audio is requested until the visitor taps the music button.
const LANGS = [
  { lang: "zh", last: "一個人想得到，一群人做得更好。", room: "走進 ROOMVERSE", music: "♪ 音樂" },
  { lang: "en", last: "One person can imagine it. A team does it better.", room: "Step into ROOMVERSE", music: "♪ Music" },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    for (const c of LANGS) {
      test(`${c.lang}: the last scene shows the closing line and links, with no overflow or page errors`, async ({ page }) => {
        const errors = [];
        const audio = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("request", (r) => { if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio.push(r.url()); });
        await page.goto(`/prototype/collab-story/?scene=4&lang=${c.lang}`);
        await expect(page.locator("#title")).toHaveText(c.last);
        await expect(page.locator("#ctaRoom")).toHaveText(c.room);
        await expect(page.locator("#ctaRoom")).toBeVisible();
        await expect(page.locator("#snd")).toHaveText(c.music);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
        expect(audio).toEqual([]);
      });
    }

    test("the first scene plays on its own and the scene dots move on", async ({ page }) => {
      await page.goto("/prototype/collab-story/?lang=zh");
      await expect(page.locator("#title")).toHaveText("一個作品，怎麼分工才不會重做？");
      await expect(page.locator(".scene.active")).toHaveCount(1);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("先和 AI 腦力激盪。");
      for (const scene of [1, 2]) {
        if (scene === 2) await page.keyboard.press("ArrowRight");
        const labels = page.locator(".scene.active .name");
        await expect(labels).toHaveCount(scene === 1 ? 3 : 7);
        for (const member of ["Paul", "CC", "ChatGPT"]) {
          await expect(labels.filter({ hasText: member })).toHaveCount(1);
        }
        expect(await page.locator(".scene.active").innerHTML()).not.toMatch(/undefined|NaN/);
      }
    });
  });
}

test("home: the collaboration strip links to the story in the page language", async ({ page }) => {
  await page.goto("/?lang=en#human-ai-model");
  const link = page.locator("#human-ai-model").getByRole("link", { name: "See how human & AI split work" });
  await expect(link).toHaveAttribute("href", /\/prototype\/collab-story\/\?from=home&lang=en/);
});
