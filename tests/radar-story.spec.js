import { expect, test } from "@playwright/test";

const STORIES = { "Xiuqin’s Radar": "/prototype/trade-radar/story/", "Xiaoqing’s Radar": "/prototype/trade-radar/story-xiaoqing/" };

for (const [name, STORY] of Object.entries(STORIES)) for (const [width, path] of [[1440, ""], [1440, "en/"], [390, ""], [390, "en/"], [320, ""], [320, "en/"]]) {
  test(`${name}: twelve pictures, every link works, words stay on the phones · ${width} ${path || "zh"}`, async ({ page, request }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(STORY + path);
    const pictures = page.locator("figure img");
    await expect(pictures).toHaveCount(12);
    for (let i = 0; i < 12; i += 1) {
      await pictures.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => pictures.nth(i).evaluate((x) => x.naturalWidth)).toBe(1200);
    }
    for (const screen of await page.locator(".screen").all()) {
      expect(await screen.evaluate((x) => x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (path) expect(await page.locator("main").innerText()).not.toMatch(/[\u3400-\u9fff]/);
    if (width === 1440) {
      for (const href of await page.locator("a[href]").evaluateAll((l) => [...new Set(l.map((x) => x.href))])) expect((await request.get(href)).ok(), href).toBe(true);
      for (const file of await page.locator("a[download]").evaluateAll((l) => l.map((x) => x.href))) expect((await (await request.get(file)).text()).length, file).toBeGreaterThan(150);
    }
    expect(errors).toEqual([]);
  });
}

test("the radar opens the story in the page language, and the first comic leads on to it", async ({ page }) => {
  await page.goto("/prototype/trade-radar/?lang=zh");
  const door = page.locator("#storyDoor");
  await expect(door).toContainText("秀琴姐的雷達");
  await page.locator("#language").click();
  await expect(door).toContainText("Xiuqin");
  await expect(page.locator("#storyCard")).toHaveAttribute("href", "story/en/");
  await expect(page.locator("#storyCard2")).toHaveAttribute("href", "story-xiaoqing/en/");
  await expect(page.locator("#storyCard2")).toContainText("Xiaoqing");
  const a = await page.locator("#storyCard").boundingBox(), b = await page.locator("#storyCard2").boundingBox();
  expect(Math.abs(a.y - b.y)).toBeLessThan(1);
  expect(b.x).toBeGreaterThan(a.x + a.width);
  await expect(page.locator("#storyDoor2")).toHaveAttribute("href", /story-xiaoqing\/en\/$/);
  await door.click();
  await expect(page.locator("h1")).toHaveText("Xiuqin’s Radar");
  await page.locator(".works a").last().click();
  await expect(page.locator("h1")).toHaveText("Xiaoqing’s Radar");
  await page.goto("/prototype/ask-xiuqin/");
  await page.locator(".end a").click();
  await expect(page.locator("#c2")).toBeInViewport();
});

test("the header with both stories fits every desktop width", async ({ page }) => {
  await page.goto("/prototype/trade-radar/?lang=en");
  await expect(page.locator("#storyDoor2")).toContainText("Xiaoqing");
  for (const width of [761, 820, 941, 1024, 1061, 1201, 1280, 1380, 1381, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    expect(await page.locator("header").evaluate((x) => x.offsetHeight), String(width)).toBeLessThan(70);
  }
});
for(const lang of ['zh','en'])for(const width of [320,390,1440]){
  test('Zhe warranty reveal and return '+lang+width,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?lang='+lang)
    await page.click('#storyCard3')
    await expect(page.locator('h1')).toHaveText(lang==='zh'?'阿哲的雷達':'Zhe’s Radar')
    await expect(page.locator('figure img')).toHaveCount(6)
    const clause=page.locator('.warranty strong')
    await expect(clause).toBeHidden()
    await page.locator('.warranty summary').press('Enter')
    await expect(clause).toBeVisible()
    expect(await page.locator('.warranty').evaluate(e=>e.scrollHeight<=e.clientHeight+1)).toBeTruthy()
    await page.click('.yours summary')
    await expect(page.locator('#prompt')).toContainText(lang==='zh'?'售後':'warranty')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    await page.click('.yours a')
    await expect(page.locator('[data-market="2"]')).toHaveAttribute('aria-pressed','true')
  })
}
