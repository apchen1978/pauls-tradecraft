import { expect, test } from "@playwright/test";

// Before Sailing, paper-food-box version: 30,000 paper food boxes. Same rules as the large version, other numbers.
const act = (page, id) => page.locator(`[data-do="${id}"]`).click();
const WALL_WORDS = /\b[Mm]ill\b|布|m²|壁布|飯店|[Hh]otel|wallcovering|染批|dye lot|東翼|西翼|east wing|west wing|\bwings?\b|工地|project site/;

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`paper-food-box version · ${lang} · ${width}px: the whole path uses the food-box numbers and no wallcovering words`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/prototype/before-sailing-food/?lang=${lang}`);
      await expect(page.locator("#ledger")).toContainText("$5,300");
      await expect(page.locator("#ledger")).toContainText("$22,300");
      await expect(page.locator(".pt-voice")).toContainText(lang === "zh" ? "30,000 個紙餐盒" : "30,000 paper food boxes");
      const seen = [await page.evaluate(() => document.body.innerText)];
      await act(page, "buy");
      await act(page, "site");
      seen.push(await page.evaluate(() => document.body.innerText));
      await expect(page.locator(".pt-ceiling-pill")).toContainText("$0.99");
      // the quote above the ceiling is turned back with the exact gap in dollars
      await page.locator("#pt-cost").fill("100");
      await act(page, "bid");
      await expect(page.locator("#reject")).toContainText("$300");
      await page.locator("#pt-cost").fill("99");
      seen.push(await page.evaluate(() => document.body.innerText));
      await act(page, "bid");
      seen.push(await page.evaluate(() => document.body.innerText));
      await expect(page.locator(".pt-clause-mark")).toBeVisible();
      await act(page, "edited");
      await expect(page.locator(".pt-end")).toContainText("$11,350");
      await expect(page.locator("#ledger")).toContainText("$7,000");
      await page.locator("details").evaluateAll(all => all.forEach(d => { d.open = true; }));
      seen.push(await page.evaluate(() => { document.querySelectorAll(".pt-foot a[href^=\"../before-sailing/\"]").forEach(a => a.remove()); return document.body.innerText; }));
      await act(page, "stress");
      await expect(page.locator(".pt-end")).toHaveText(lang === "zh" ? "晚收 30 天：兩種條款都超出 $15,000 的資金額度。" : "30 days late: both clauses exceed the $15,000 funding limit.");
      await expect(page.locator("#ledger")).toContainText("$22,700");
      await act(page, "clear");
      await expect(page.locator(".pt-end")).toContainText("$11,350");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const text of seen) expect(text.replace(/換個行業看：飯店壁布版|Another trade: hotel wallcovering/g, "")).not.toMatch(WALL_WORDS);
      expect(errors).toEqual([]);
    });
  }
}

test("paper-food-box version: credit, signing, declining and the encore is not shown", async ({ page }) => {
  await page.goto("/prototype/before-sailing-food/?lang=zh");
  await act(page, "buy");
  await act(page, "mill");
  await expect(page.locator("#ledger")).toContainText("$13,790");
  await act(page, "bid");
  await act(page, "signed");
  await expect(page.locator(".pt-end")).toContainText("$7,550");
  await expect(page.locator(".pt-act")).toHaveCount(0);
  await act(page, "undo");
  await act(page, "decline");
  await expect(page.locator("#ledger .pt-val")).toHaveText(["$0", "$0"]);
});

test("the two versions link to each other and the small one keeps the shared styling", async ({ page }) => {
  await page.goto("/prototype/before-sailing/?lang=en");
  await expect(page.locator('.pt-foot a[href*="before-sailing-food"]')).toHaveAttribute("href", "../before-sailing-food/?lang=en");
  await page.goto("/prototype/before-sailing-food/?lang=en");
  const link = page.locator('.pt-foot a[href^="../before-sailing/"]');
  await expect(link).toHaveAttribute("href", "../before-sailing/?lang=en");
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector(".pt-board")).borderRadius);
  expect(bg).not.toBe("0px");
  await link.click();
  await expect(page).toHaveURL(/\/prototype\/before-sailing\/\?lang=en$/);
});

test("Food boxes: funding follows the previewed clause and the last safe day", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/prototype/before-sailing-food/?lang=zh");
  await expect(page.locator(".pt-stakes")).toContainText("$7,300");
  await act(page,"buy");
  await expect(page.locator(".pt-impact")).toContainText("$900");
  await act(page,"site");
  await expect(page.locator(".pt-impact")).toContainText("$10,950");
  await page.locator("#pt-cost").fill("99");
  await act(page,"bid");
  await expect(page.locator("#ledger")).toContainText("$22,700");
  await act(page,"pin-ship");
  await expect(page.locator("#ledger")).toContainText("$11,350");
  await act(page,"edited");
  await act(page,"late-14");
  await expect(page.locator("#ledger")).toContainText("$11,350");
  await act(page,"late-15");
  await expect(page.locator("#ledger")).toContainText("$22,700");
  await act(page,"again");
  await act(page,"mill");
  await expect(page.locator(".pt-impact")).toContainText("$250");
  await act(page,"buy");
  await act(page,"bid");
  await act(page,"edited");
  await act(page,"late-9");
  await expect(page.locator("#ledger")).toContainText("$13,790");
  await act(page,"late-10");
  await expect(page.locator("#ledger")).toContainText("$22,550");
});
