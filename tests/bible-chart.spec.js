import { expect, test } from "@playwright/test";

// Bible reading chart (Paul 2026-12-08): 66 books, 1,189 chapters; tap strikes a chapter, tap again crosses it, tap again clears it.
// Progress lives only in this browser (localStorage); nothing leaves the page.
const PAGE = "/prototype/bible-chart/";
// On phones the plan and quick-mark blocks start folded; open them the way a visitor would.
const openTools = (page) => page.evaluate(() => document.querySelectorAll("details.tool").forEach((d) => (d.open = true)));

for (const width of [390, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test("the chart has 66 books and 1,189 chapters, nothing scrolls sideways, and nothing leaves the page", async ({ page }) => {
      const external = [], errors = [];
      page.on("request", (r) => { if (!r.url().startsWith("http://127.0.0.1")) external.push(r.url()); });
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(PAGE);
      expect(await page.locator("details.book").count()).toBe(66);
      expect(await page.locator(".cell").count()).toBe(1189);
      expect(await page.evaluate(() => window.__bible)).toEqual({ total: 1189, otTotal: 929, books: 66 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("a chapter goes unread, read, second time, then clear; the totals follow; a reload keeps it", async ({ page }) => {
      await page.goto(PAGE);
      const first = page.locator("#book0 .cell").first();
      await expect(first).toHaveAttribute("aria-label", "創世記 第 1 章，未讀");
      await first.click(); await expect(first).toHaveAttribute("data-s", "1"); await expect(page.locator("#readN")).toHaveText("1");
      await first.click(); await expect(first).toHaveAttribute("data-s", "2"); await expect(page.locator("#twoN")).toHaveText("1");
      await page.reload();
      await expect(page.locator("#book0 .cell").first()).toHaveAttribute("data-s", "2");
      await expect(page.locator("#readN")).toHaveText("1");
      await page.locator("#book0 .cell").first().click();
      await expect(page.locator("#readN")).toHaveText("0");
    });

    test("quick marking a whole short book completes it and checks the range", async ({ page }) => {
      await page.goto(PAGE); await openTools(page);
      await page.selectOption("#qBook", "7"); // 路得記, 4 chapters
      await page.fill("#qFrom", "1"); await page.fill("#qTo", "4");
      await page.click("#qRead");
      await expect(page.locator("#book7")).toHaveClass(/done/);
      await expect(page.locator("#readN")).toHaveText("4");
      await page.fill("#qTo", "9"); await page.click("#qRead");
      await expect(page.locator("#qMsg")).toContainText("1 到 4");
      await expect(page.locator("#readN")).toHaveText("4");
    });

    test("a plan shows the daily pace and the progress code round-trips", async ({ page }) => {
      await page.goto(PAGE); await openTools(page);
      await page.fill("#start", "2026-01-01"); await page.fill("#end", "2026-12-31");
      await expect(page.locator("#planMsg")).toContainText("共 365 天");
      await expect(page.locator("#planMsg")).toContainText("3.3");
      await page.locator("#book0 .cell").nth(2).click();
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
      await page.click("#exportBtn");
      const code = await page.inputValue("#code");
      expect(code.length).toBeGreaterThan(20);
      await page.click("#resetBtn"); await page.click("#resetBtn");
      await expect(page.locator("#readN")).toHaveText("0");
      await page.fill("#importBox", code); await page.click("#importBtn");
      await expect(page.locator("#readN")).toHaveText("1");
      await page.fill("#importBox", "garbage"); await page.click("#importBtn");
      await expect(page.locator("#ioMsg")).toContainText("不是有效");
    });
  });
}

test("the blank printable chart (A4 PDF) is offered as a download and the file is a real PDF", async ({ page }) => {
  await page.goto(PAGE);
  const link = page.locator("#blankPdf");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("download", /.+/);
  const href = await link.getAttribute("href");
  const res = await page.request.get(href);
  expect(res.ok()).toBe(true);
  expect(res.headers()["content-type"]).toContain("pdf");
  const body = await res.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  expect(body.length).toBeGreaterThan(20000);
});
