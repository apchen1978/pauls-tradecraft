import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// public/prototype/payback/ is served straight from the repository folder (the prototype is not part of the home page).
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
  base = `http://127.0.0.1:${server.address().port}/prototype/payback/`;
});
test.afterAll(() => server.close());

const setUses = (page, value) => page.locator("#uses").evaluate((node, v) => { node.value = String(v); node.dispatchEvent(new Event("input", { bubbles: true })); }, value);

for (const viewport of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
  test(`payback ${viewport.w}px: the example answers at first sight and the slider shows where it pays back`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.setViewportSize({ width: viewport.w, height: viewport.h });
    await page.goto(base);

    await expect(page.locator("h1")).toHaveText("用幾次才回本？");
    await expect(page.locator("#answer-main")).toHaveText("要用 60 次才回本");
    await expect(page.locator("#answer-detail")).toContainText("每週用 3 次，大約 20 週");
    // the answer is on the first screen, and nothing scrolls sideways
    const box = await page.locator("#answer").boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.h);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    // the slider: short, exactly even, past it (all written out, not only coloured)
    await setUses(page, 59);
    await expect(page.locator("#state")).toContainText("還差 20 元回本");
    await setUses(page, 60);
    await expect(page.locator("#state")).toContainText("剛好回本");
    await setUses(page, 70);
    await expect(page.locator("#state")).toContainText("多省 200 元");
    await expect(page.locator("#uses-label")).toHaveText("70");
    // one dot is marked as the pay-back point
    await expect(page.locator("#dots .dot.edge")).toHaveCount(1);

    // a price that does not divide evenly rounds the number of uses up
    await page.locator("#price").fill("1250");
    await expect(page.locator("#answer-main")).toHaveText("要用 63 次才回本");
    // a cheaper thing pays back sooner; one that saves more per use too
    await page.locator("#price").fill("600");
    await expect(page.locator("#answer-main")).toHaveText("要用 30 次才回本");
    await page.locator("#per").fill("100");
    await expect(page.locator("#answer-main")).toHaveText("要用 6 次才回本");
    // a thing that saves more than it costs pays back at the first use
    await page.locator("#per").fill("900");
    await expect(page.locator("#answer-main")).toHaveText("要用 1 次才回本");
    expect(problems).toEqual([]);
  });
}

test("payback: empty, zero, negative and text never give a wrong answer", async ({ page }) => {
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto(base);
  for (const bad of ["", "0", "-5", "abc", "1,5", "1e3"]) {
    await page.locator("#price").fill(bad);
    await expect(page.locator("#answer-main")).toHaveText("先填價錢和每次省多少");
    await expect(page.locator("#price-help")).toContainText("請填大於 0 的數字");
    await expect(page.locator("#uses")).toBeDisabled();
  }
  await page.locator("#price").fill("1200");
  await page.locator("#per").fill("0");
  await expect(page.locator("#answer-main")).toHaveText("先填價錢和每次省多少");
  await page.locator("#per").fill("20");
  await expect(page.locator("#answer-main")).toHaveText("要用 60 次才回本");
  // the weekly number is optional: blank leaves the first line, junk says so but keeps the answer
  await page.locator("#week").fill("");
  await expect(page.locator("#answer-detail")).toContainText("填上你每週大概用幾次");
  await page.locator("#week").fill("0");
  await expect(page.locator("#week-help")).toContainText("1 以上的整數");
  await expect(page.locator("#answer-main")).toHaveText("要用 60 次才回本");
  expect(problems).toEqual([]);
});

test("payback: the plain wording is on the page and nothing claims more than the arithmetic", async ({ page }) => {
  await page.goto(base);
  await expect(page.locator("main")).toContainText("這是你自己的估計，只算錢");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/ROI|老闆|保證|投資建議|驗證過/);
});
