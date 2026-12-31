import { test, expect } from "@playwright/test";

const R = "/prototype/trade-radar/";
const CASES = { ae: ["both", "53", "106"], de: ["both", "fabric", "finished"], us: ["with", "request", "none"], sg: ["100", "300", "500"], jp: ["100", "300"], uk: ["stock", "made", "unsure"], au: ["bottle", "lids", "stock"] };
const url = (id, lang) => `${R}?lang=${lang}${id === "ae" ? "" : `&product=${id}`}`;
test.use({ storageState: { cookies: [], origins: [] }, reducedMotion: "reduce" });

for (const [width, height, lang] of [[390, 844, "zh"], [1440, 900, "en"]]) {
  test(`two ways in, and every choice says who stays and who waits · ${width} ${lang}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    for (const [id, values] of Object.entries(CASES)) {
      await page.goto(url(id, lang));
      await expect(page.locator("#pitch a")).toHaveAttribute("href", `find/?lang=${lang}`);
      const useOwn = page.locator("#pitch a:visible, #findOpen:visible");
      await expect(useOwn).toHaveCount(1);
      await expect(useOwn).toHaveAttribute("href", `find/?lang=${lang}`);
      for (const b of await page.locator("#pitch button:visible, #pitch a:visible, #findOpen:visible").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(useOwn).toBeInViewport({ ratio: 1 });
      await expect(page.locator(".ans-sample")).toBeVisible();
      for (const v of values) {
        await page.locator(`[data-ez="${v}"]`).click();
        await expect(page.locator(`[data-ez="${v}"]`)).toHaveAttribute("aria-pressed", "true");
        if (id === "uk") { await expect(page.locator(".fl-held li, .fl-fits li")).toHaveCount(0); continue; }
        // The same number the answer card gives, and one reason for each company on hold.
        const [ok, of] = await page.locator("#steps .ans-fit").evaluate((e) => [Number(e.querySelector("b").textContent.split("→").pop()), e.querySelectorAll("u").length]);
        await expect(page.locator(".fl-fits li")).toHaveCount(ok);
        await expect(page.locator(".fl-held li")).toHaveCount(of - ok);
        for (const text of await page.locator(".fl-held span").allInnerTexts()) expect(text.length).toBeGreaterThan(lang === "zh" ? 5 : 8);
        expect(await page.locator(".fl-back").count() > 0).toBe(of > ok);
        if (lang === "en") expect(await page.locator(".ans-verdict").innerText()).not.toMatch(/[\u4e00-\u9fff]/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

test("supplying 53 cm only puts the two hotel routes on hold, and names the way back", async ({ page }) => {
  await page.goto(url("ae", "zh"));
  await page.locator('[data-ez="53"]').click();
  await expect(page.locator(".fl-held b")).toContainText(["Dune Meridian", "Tamar Court"]);
  await expect(page.locator(".fl-back")).toHaveText("如果也能供 106 公分，Dune Meridian、Tamar Court 就值得重新評估。");
  await expect(page.locator(".ans-verdict")).toContainText("另外 5 家還沒做供貨試算");
});

test("the real search keeps its numbers, date and disclosure, and stays out of the standard version", async ({ page }) => {
  await page.goto(url("ae", "zh"));
  const run = page.locator("#realRun");
  // The simple version keeps the real search behind one line until the visitor opens it.
  await expect(run).toBeHidden();
  await page.locator("#easyExtras > summary").click();
  await expect(run.locator(".rr-tally b")).toHaveText(["8", "8", "1", "0"]);
  await expect(run).toContainText("2026 年 12 月 24 日");
  await expect(run).toContainText("成效未驗證");
  await expect(run).toContainText("如果你供的是台灣茶，這家先暫緩");
  // Real company names and their addresses stay off the page.
  await expect(run.locator(".rr-src a")).toHaveCount(0);
  await expect(run.locator(".rr-src")).toContainText("一家日本茶專賣店");
  await run.locator(".fl-ways a").nth(1).click();
  await expect(page.locator("#tea-run .hold")).toHaveCount(1);
  await expect(page.locator("#tea-run .hold")).toContainText("先暫緩");
  await expect(page.locator("#tea-run")).toBeInViewport();
  await expect(page.locator("#tea-run .tally b")).toHaveText(["8", "8", "1", "0"]);
  await page.goto(`${R}?lang=zh&view=full`);
  await expect(page.locator("#list")).toBeVisible();
  await expect(page.locator("#realRun")).toBeHidden();
  await expect(page.locator("#pitch")).toBeHidden();
});

for (const [lang, name, hold] of [["zh", "換成我的產品", "如果你供的是台灣茶，這家先暫緩"], ["en", "Use my own product", "If your tea is from Taiwan, put this one on hold"]]) {
  test(`one name for the way to your own product · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url("ae", lang));
    for (const at of ["#findOpen", "#pitch a", "#realRun .rr-go", "#findCard em"]) await expect(page.locator(at)).toContainText(name);
    await expect(page.locator("#realRun")).toContainText(hold);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

for (const lang of ["zh", "en"]) {
  test(`simple mode shows the lead and the complete first question on arrival · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url("ae", lang));
    await expect(page.locator("#findOpen")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("#pitch .fl-ways")).toBeHidden();
    await expect(page.locator("#markets [data-market]")).toHaveCount(8);
    await expect(page.locator(".ans-who strong")).toContainText("Saffron Arch");
    for (const selector of [".ans-who strong", ".ans-ask dd"]) {
      await expect(page.locator(selector)).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.locator('#viewPick [data-view=full]').click();
    await expect(page.locator("#findOpen")).toBeVisible();
  });
}

for (const width of [390, 1440]) {
  test(`An early English click cannot land in Chinese · ${width}`, async ({page}) => {
    await page.setViewportSize({width,height:width===390?844:900})
    let release
    const blocked = new Promise(resolve => {release=resolve})
    await page.route('**/trade-radar/app.js*',async route=>{
      await blocked
      await route.continue()
    })
    try {
      await page.goto(R+'?lang=en',{waitUntil:'commit'})
      await page.locator('#findCard').waitFor({state:'attached'})
      for (const selector of ['#findOpen','#findCard']) {
        await expect(page.locator(selector)).not.toHaveAttribute('href',/lang=zh/)
        await expect(page.locator(selector)).toBeHidden()
      }
    } finally {
      release()
    }
    await expect(page.locator('#findOpen')).toHaveAttribute('href','find/?lang=en')
    await expect(page.locator('#findCard')).toHaveAttribute('href','find/?lang=en')
    await page.locator('#pitch a:visible,#findOpen:visible').first().click()
    await expect(page).toHaveURL(/trade-radar\/find\/\?lang=en/)
    await expect(page.locator('html')).toHaveAttribute('lang','en')
  })
}
