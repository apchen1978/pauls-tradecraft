import { expect, test } from "@playwright/test";

// The 35-second RFQ story (Rev B): inquiry, known vs unknown, decision 1, the buyer changes terms, decision 2.
// Example data only; audio stays unloaded until the visitor taps the music button.
const LANGS = [
  { lang: "zh", last: "用今天的證據，做今天的決定。", music: "♪ 音樂", note: "示範資料，成效未驗證。", first: "這張海外訂單，現在該不該報價？", cta: "90 秒看懂這張詢價" },
  { lang: "en", last: "Decide today on today’s evidence.", music: "♪ Music", note: "Demo cases use example data; outcomes not verified.", first: "This overseas order: quote now, or not?", cta: "See the 90-second version" },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    for (const c of LANGS) {
      test(`${c.lang}: the last scene shows the closing line, both links and the disclaimer with no overflow, errors or audio`, async ({ page }) => {
        const errors = [];
        const audio = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("request", (r) => { if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio.push(r.url()); });
        await page.goto(`/prototype/rfq-story/?scene=4&lang=${c.lang}`);
        await expect(page.locator("#title")).toHaveText(c.last);
        await expect(page.locator("#ctaScore")).toBeVisible();
        await expect(page.locator("#ctaScore")).toHaveText(c.cta);
        await expect(page.locator("#ctaScore")).toHaveAttribute("href", `/prototype/rfq-90-seconds/?lang=${c.lang}`);
        await expect(page.locator("#ctaStory")).toHaveAttribute("href", `/prototype/garage-rfq-workflow-001/?lang=${c.lang}`);
        await expect(page.locator("#note")).toHaveText(c.note);
        await expect(page.locator("#snd")).toHaveText(c.music);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
        expect(audio).toEqual([]);
      });
    }

    test("the first scene autoplays and ArrowRight walks through the five scenes", async ({ page }) => {
      await page.goto("/prototype/rfq-story/?lang=zh");
      await expect(page.locator("#title")).toHaveText(LANGS[0].first);
      await expect(page.locator(".scene.active")).toHaveCount(1);
      for (const title of ["不補空白，只把空白標出來。", "證據核實後，這一刻可以報價。", "買方改口，原決定過期了。", "用今天的證據，做今天的決定。"]) {
        await page.keyboard.press("ArrowRight");
        await expect(page.locator("#title")).toHaveText(title);
      }
    });
  });
}

test("reduced motion stays paused and legible on the stale-decision scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/prototype/rfq-story/?scene=3&lang=en");
  await expect(page.locator("#page")).toHaveClass(/paused/);
  await expect(page.locator("#title")).toHaveText("The buyer changed terms. The old decision went stale.");
  await expect(page.locator(".scene.active")).toContainText("Stale");
});

test("the story keeps to the public-text rules: example data, no real names, no commitments", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto(`/prototype/rfq-story/?scene=4&lang=${lang}`);
    const text = await page.evaluate(() => document.body.innerText + " " + document.querySelector("#stage").textContent);
    expect(text).not.toMatch(/虛構|中間層|A2A|CDD|聯絡 ?Paul|@[a-z]+\./i);
    expect(text).not.toMatch(/[$＄]|USD|US\$|NT\$/);
  }
});

test("the language switch rebuilds the story without losing the scene", async ({ page }) => {
  await page.goto("/prototype/rfq-story/?scene=2&lang=zh");
  await page.locator('.lang button[data-lang="en"]').click();
  await expect(page.locator("#title")).toHaveText("With the evidence confirmed, quoting is justified, for now.");
  await expect(page).toHaveURL(/lang=en/);
});
