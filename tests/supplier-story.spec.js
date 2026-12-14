import { expect, test } from "@playwright/test";

// The 35-second Supplier Scorecard story: three example factories, gates before scores, evidence before rank.
// Example data only; audio stays unloaded until the visitor taps the music button.
const LANGS = [
  { lang: "zh", last: "價格只是起點，證據才決定誰當主力。", music: "♪ 音樂", note: "示範資料，成效未驗證。", first: "這筆單，交給哪家工廠？", cta: "試用供應商評級台" },
  { lang: "en", last: "Price is only the start; evidence decides who leads.", music: "♪ Music", note: "Demo cases use example data; outcomes not verified.", first: "Which factory gets this order?", cta: "Try the Supplier Scorecard" },
];

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    for (const c of LANGS) {
      test(`${c.lang}: the last scene shows the closing line, scorecard link and disclaimer with no overflow, errors or audio`, async ({ page }) => {
        const errors = [];
        const audio = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("request", (r) => { if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio.push(r.url()); });
        await page.goto(`/prototype/supplier-story/?scene=4&lang=${c.lang}`);
        await expect(page.locator("#title")).toHaveText(c.last);
        await expect(page.locator("#ctaScore")).toBeVisible();
        await expect(page.locator("#ctaScore")).toHaveText(c.cta);
        await expect(page.locator("#ctaScore")).toHaveAttribute("href", `/prototype/supplier-scorecard/?lang=${c.lang}`);
        await expect(page.locator("#ctaStory")).toHaveAttribute("href", `/prototype/one-deal-story/?lang=${c.lang}`);
        await expect(page.locator("#note")).toHaveText(c.note);
        await expect(page.locator("#snd")).toHaveText(c.music);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
        expect(audio).toEqual([]);
      });
    }

    test("the first scene autoplays and ArrowRight walks through the gates and the ranking flip", async ({ page }) => {
      await page.goto("/prototype/supplier-story/?lang=zh");
      await expect(page.locator("#title")).toHaveText(LANGS[0].first);
      await expect(page.locator(".scene.active")).toHaveCount(1);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("只看分數，C 排第一。");
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("先看門檻，再談價格。");
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#title")).toHaveText("補上證據，第一名才算數。");
    });
  });
}

test("reduced motion stays paused and legible on the ranking scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/prototype/supplier-story/?scene=3&lang=en");
  await expect(page.locator("#page")).toHaveClass(/paused/);
  await expect(page.locator("#title")).toHaveText("The top spot only counts once the evidence is in.");
  await expect(page.locator(".scene.active")).toContainText("Too close");
});

test("the story keeps to the public-text rules: example data, no real names, no amounts", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto(`/prototype/supplier-story/?scene=4&lang=${lang}`);
    const text = await page.evaluate(() => document.body.innerText + " " + document.querySelector("#stage").textContent);
    expect(text).not.toMatch(/虛構|中間層|A2A|CDD|聯絡 ?Paul/);
    expect(text).not.toMatch(/[$＄]|USD|US\$|NT\$/);
  }
});

test("the language switch rebuilds the story without losing the scene", async ({ page }) => {
  await page.goto("/prototype/supplier-story/?scene=2&lang=zh");
  await page.locator('.lang button[data-lang="en"]').click();
  await expect(page.locator("#title")).toHaveText("Check the gates before the price.");
  await expect(page).toHaveURL(/lang=en/);
});
