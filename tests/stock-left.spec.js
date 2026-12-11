import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// public/prototype/stock-left/ is served straight from the repository folder, like payback and time-fit.
const ROOT = resolve("public");
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname); if (path.endsWith("/")) path += "index.html";
    const file = resolve(ROOT, `.${path}`);
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.statusCode = 404; res.end("not found"); return; }
    res.setHeader("Content-Type", extname(file) === ".html" ? "text/html; charset=utf-8" : "application/octet-stream"); res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/prototype/stock-left/`;
});
test.afterAll(() => server.close());

const setDay = (page, value) => page.locator("#day").evaluate((node, v) => { node.value = String(v); node.dispatchEvent(new Event("input", { bubbles: true })); }, value);

for (const viewport of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
  test(`stock-left ${viewport.w}px: the example answers at first sight and the day strip shows the last day to order`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.setViewportSize({ width: viewport.w, height: viewport.h });
    await page.goto(base);

    await expect(page.locator("h1")).toHaveText("還夠用幾天？");
    // 500 g at 30 g a day lasts 16 full days; delivery 3 days and a 2-day buffer: order by day 11
    await expect(page.locator("#answer-main")).toHaveText("還能用 16 天");
    await expect(page.locator("#answer-detail")).toContainText("最晚 11 天後");
    await expect(page.locator("#answer-detail")).toContainText("到貨時還剩 2 天份");
    const box = await page.locator("#answer").boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.h);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    // one square per day; one marked as the last day to order; the run-out days are drawn as empty
    await expect(page.locator("#days .day.order")).toHaveCount(1);
    expect(await page.locator("#days .day").count()).toBeGreaterThanOrEqual(16);
    await expect(page.locator("#days .day.out").first()).toBeAttached();

    // the slider: before, on and after the order day, and after the run-out (all written out, not only coloured)
    await expect(page.locator("#state")).toContainText("還剩 500 克");
    await setDay(page, 11);
    await expect(page.locator("#state")).toContainText("就是今天：該下單了");
    await setDay(page, 13);
    await expect(page.locator("#state")).toContainText("已經過了最晚下單日");
    await setDay(page, 18);
    await expect(page.locator("#state")).toContainText("已經用完 2 天了");

    // little left: order today, and say it will run short
    await page.locator("#left").fill("60");
    await expect(page.locator("#answer-main")).toHaveText("還能用 2 天");
    await expect(page.locator("#answer-detail")).toContainText("今天就該下單了");
    await expect(page.locator("#answer-detail")).toContainText("先斷貨 1 天");
    // a bad number is named, not guessed
    await page.locator("#daily").fill("0");
    await expect(page.locator("#answer-main")).toHaveText("先把四個數字填好");
    await expect(page.locator("#daily")).toHaveAttribute("aria-invalid", "true");
    expect(problems).toEqual([]);
  });
}
