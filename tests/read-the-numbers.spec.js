import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// prototype/read-the-numbers/ is copied into dist by the deploy workflow, so serve the repository folder directly (same approach as the Four Pitches spec).
const ROOT = resolve(".");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname); if (path.endsWith("/")) path += "index.html";
    let file = resolve(ROOT, `.${path}`);
    if (!existsSync(file) || statSync(file).isDirectory()) file = resolve(ROOT, "public", `.${path}`);
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.statusCode = 404; res.end("not found"); return; }
    res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream"); res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/prototype/read-the-numbers/`;
});
test.afterAll(() => server.close());

for (const lang of ["zh", "en"]) {
  test(`read the numbers ${lang}: the chain, the cost and the two readings follow the week, and the verdict is not one-size-fits-all`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400 && !/favicon/.test(response.url())) problems.push(`${response.status()} ${response.url()}`); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}?lang=${lang}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "zh-Hant");
    const weeks = page.locator("#weeks .week");
    await expect(weeks).toHaveCount(4);
    await expect(page.locator("#funnel .stage")).toHaveCount(5);
    // week 4 is the default: the biggest number is 4 times week 1, the cost per sample request went 33 -> 110
    await expect(weeks.nth(3)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#funnel .cost b")).toHaveText("$110");
    await expect(page.locator("#readings .reading.a")).toContainText("4");
    await expect(page.locator("#readings .reading.b")).toContainText("$33");
    await expect(page.locator("#readings .reading.b")).toContainText("$110");
    const verdicts = {};
    for (let i = 0; i < 4; i++) {
      await weeks.nth(i).click();
      await expect(weeks.nth(i)).toHaveAttribute("aria-pressed", "true");
      verdicts[i] = (await page.locator("#readings .reading.b .do, #readings .reading.b .say").allInnerTexts()).join(" | ");
      expect(await page.locator("#funnel .stage").count()).toBe(5);
    }
    // week 1 has nothing to compare with; week 2 is "watch"; weeks 3 and 4 say do not scale yet; the readings differ
    expect(new Set(Object.values(verdicts)).size).toBe(4);
    await weeks.nth(1).click();
    await expect(page.locator("#funnel .cost b")).toHaveText("$41");
    await expect(page.locator("#readings .reading.b .do")).toContainText(lang === "en" ? "watch one more week" : "再看一週");
    await weeks.nth(2).click();
    await expect(page.locator("#funnel .cost b")).toHaveText("$58");
    await expect(page.locator("#readings .reading.b .do")).toContainText(lang === "en" ? "do not scale yet" : "先別加碼");
    // the first week is the baseline: every bar sits on the dashed line
    await weeks.nth(0).click();
    await expect(page.locator("#readings .reading")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("read the numbers: the address picks the week, the language toggle rewrites the page, and no claim about real results appears", async ({ page }) => {
  await page.goto(`${base}?lang=en&week=2`);
  await expect(page.locator("#weeks .week").nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#funnel .cost b")).toHaveText("$41");
  await page.locator('.lang button[data-lang="zh"]').click();
  await expect(page.locator("#weeks .week").first()).toContainText("第 1 週");
  expect(page.url()).toContain("lang=zh");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/ROI|guarantee|保證|benchmark of|平均成效/i);
  await expect(page.locator("#boundary")).toContainText("虛擬");
  expect(await page.locator("body").innerText()).not.toMatch(/虛構/);
  expect(await page.content()).not.toMatch(/虛構|fictional/i);
});

test("the Digital Garage lists Read the Numbers with a marketing lens and the language in its link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?lang=en");
  const link = page.locator('#garage a[href^="/prototype/read-the-numbers/"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/prototype/read-the-numbers/?lang=en");
  const card = page.locator("#garage article", { has: page.locator('a[href^="/prototype/read-the-numbers/"]') });
  await expect(card).toContainText("Marketing lens");
});
