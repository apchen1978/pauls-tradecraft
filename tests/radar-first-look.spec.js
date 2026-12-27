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
      for (const b of await page.locator("#pitch button, #pitch a").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(page.locator("#pitch a")).toBeInViewport({ ratio: 1 });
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
  await expect(run.locator(".rr-tally b")).toHaveText(["8", "8", "1", "0"]);
  await expect(run).toContainText("2026 年 12 月 24 日");
  await expect(run).toContainText("成效未驗證");
  await run.locator(".fl-ways a").nth(1).click();
  await expect(page.locator("#tea-run")).toBeInViewport();
  await expect(page.locator("#tea-run .tally b")).toHaveText(["8", "8", "1", "0"]);
  await page.goto(`${R}?lang=zh&view=full`);
  await expect(page.locator("#list")).toBeVisible();
  await expect(page.locator("#realRun")).toBeHidden();
  await expect(page.locator("#pitch")).toBeHidden();
});
