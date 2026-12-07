import { expect, test } from "@playwright/test";

// The 35-second One Deal story (Prospecting -> Commitment -> Profit). Audio stays unloaded until tap.
const LANGS = [
  { lang: "zh", last: "每一步各自獨立，也可以只用其中一步。", contact: "帶一筆商機來聊", music: "♪ 音樂", note: "示範用範例資料，成效未驗證。" },
  { lang: "en", last: "Each step works on its own, and you can use just one.", contact: "Bring a deal to discuss", music: "♪ Music", note: "Demo cases use example data; outcomes not verified." },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    for (const c of LANGS) {
      test(`${c.lang}: the last scene shows the closing line, disclaimer and contact CTA with no overflow or errors`, async ({ page }) => {
        const errors = [];
        const audio = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("request", (r) => { if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio.push(r.url()); });
        await page.goto(`/prototype/one-deal-story/?scene=4&lang=${c.lang}`);
        await expect(page.locator("#title")).toHaveText(c.last);
        await expect(page.locator("#ctaContact")).toHaveText(c.contact);
        await expect(page.locator("#ctaContact")).toBeVisible();
        await expect(page.locator("#note")).toHaveText(c.note);
        await expect(page.locator("#snd")).toHaveText(c.music);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
        expect(audio).toEqual([]);
      });
    }

    test("the first scene keeps disclaimer visible and ArrowRight advances to the USD 144,000 gate", async ({ page }) => {
      await page.goto("/prototype/one-deal-story/?lang=zh");
      await expect(page.locator("#title")).toHaveText("12 個示例裡，現在值得先開發的只有 4 家。");
      await expect(page.locator("#note")).toHaveText("示範用範例資料，成效未驗證。");
      await expect(page.locator(".scene.active")).toHaveCount(1);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("這筆 14.4 萬美元的示範訂單，現在還不能接。");
    });
  });
}

test("home: the One Deal section links to the 35-second One Deal story in the page language", async ({ page }) => {
  await page.goto("/?lang=en");
  const link = page.locator("#one-deal-quick").getByRole("link", { name: "Watch the 35s story" });
  await expect(link).toHaveAttribute("href", /\/prototype\/one-deal-story\/\?from=home&lang=en/);
});
