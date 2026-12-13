import { expect, test } from "@playwright/test";

// The 35-second AI Learning story. Audio is never requested until the visitor taps the music button.
const LANGS = [
  { lang: "zh", last: "把小實驗，存成帶得走的記憶。", guide: "看《一頁入門指南》", music: "♪ 音樂" },
  { lang: "en", last: "Turn small trials into shared team memory.", guide: "Read the 1-page guide", music: "♪ Music" },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    for (const c of LANGS) {
      test(`${c.lang}: the last scene shows the closing line and guide CTA, with no overflow or page errors`, async ({ page }) => {
        const errors = [];
        const audio = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("request", (r) => { if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio.push(r.url()); });
        await page.goto(`/prototype/ai-learning-story/?scene=4&lang=${c.lang}`);
        await expect(page.locator("#title")).toHaveText(c.last);
        await expect(page.locator("#ctaGuide")).toHaveText(c.guide);
        await expect(page.locator("#ctaGuide")).toBeVisible();
        await expect(page.locator("#snd")).toHaveText(c.music);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
        expect(audio).toEqual([]);
      });
    }

    test("the first scene plays on its own and keyboard arrows advance scenes", async ({ page }) => {
      await page.goto("/prototype/ai-learning-story/?lang=zh");
      await expect(page.locator("#title")).toHaveText("先砍瑣事，不是先學全部。");
      await expect(page.locator(".scene.active")).toHaveCount(1);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("從聊天，跨進看得到的交辦。");
    });
  });
}

test("home: the AI Lab section links to the 35-second AI learning story in the page language", async ({ page }) => {
  await page.goto("/?lang=en#ai-lab");
  const link = page.locator("#ai-lab").getByRole("link", { name: "See how a team starts with AI" });
  await expect(link).toHaveAttribute("href", /\/prototype\/ai-learning-story\/\?from=home&lang=en/);
});
