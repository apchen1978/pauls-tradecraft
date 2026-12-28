import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// prototype/rfq-90-seconds/ is copied into dist by the deploy workflow, so serve the repository folder directly.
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
  base = `http://127.0.0.1:${server.address().port}/prototype/rfq-90-seconds/`;
});
test.afterAll(() => server.close());

const FORBIDDEN = /ROI|老闆|前職|中間層|A2A|延米|@[a-z0-9-]+\.[a-z]{2,}/i;
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`90-second read ${lang} ${width}px: the conclusion and the three pieces of evidence are readable without clicking`, async ({ page }) => {
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("response", (response) => { if (response.status() >= 400 && !/favicon/.test(response.url())) problems.push(`${response.status()} ${response.url()}`); });
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`${base}?lang=${lang}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "zh-Hant");
      await expect(page.locator("h1")).toHaveText(lang === "en" ? "Should this overseas order be quoted right now?" : "這張海外訂單，現在該不該報價？");
      // the conclusion sits above the evidence and is visible without any interaction
      await expect(page.locator(".answer")).toBeVisible();
      await expect(page.locator(".answer")).toContainText(lang === "en" ? "No formal quote yet" : "先不發正式報價");
      // three pieces of evidence, in order
      await expect(page.locator("#path > .ev")).toHaveCount(3);
      expect(await page.locator("#path > .ev").evaluateAll((items) => items.map((item) => item.dataset.ev))).toEqual(["judgment", "hold", "handover"]);
      await expect(page.locator('[data-ev="judgment"] .box').first().locator("li")).toHaveCount(3);
      await expect(page.locator('[data-ev="judgment"] .box.open li')).toHaveCount(5);
      await expect(page.locator('[data-ev="hold"] .badge')).toHaveText(lang === "en" ? "Conditional hold" : "有條件暫緩");
      await expect(page.locator('[data-ev="hold"] .gaps li')).toHaveCount(3);
      const hold = page.locator('[data-ev="hold"]');
      await expect(hold.locator('.stale')).toBeVisible();
      await expect(hold.locator('.after-revb-title')).toHaveText(lang === "en" ? "After Rev B" : "Rev B 之後");
      await expect(hold.locator('.after-revb .box')).toHaveCount(2);
      await expect(hold.locator('.after-revb .box').first().locator('h3')).toHaveText(lang === "en" ? "Can start now" : "可先做");
      await expect(hold.locator('.after-revb .box').last().locator('h3')).toHaveText(lang === "en" ? "Cannot be promised" : "不能承諾");
      const canStart = await hold.locator('.after-revb .box').first().innerText();
      expect(canStart).toContain(lang === "en" ? "samples and how they will be judged" : "試樣與驗收方式");
      expect(canStart).toContain(lang === "en" ? "scope and cost" : "範圍與費用");
      expect(canStart).not.toMatch(lang === "en" ? /price|margin|payment terms|capacity|delivery/i : /價格|毛利|帳期|產能|交期/);
      const cannot = await hold.locator('.after-revb .box').last().innerText();
      for (const term of lang === "en" ? ["Price", "margin", "payment terms", "capacity", "delivery"] : ["價格", "毛利", "帳期", "產能", "交期"]) expect(cannot).toContain(term);
      await expect(hold.locator('.sample-boundary')).toHaveText(lang === "en" ? "A passed sample is not agreement on price or production delivery." : "樣品通過也不等於同意價格或量產交期。");
      await expect(hold.locator('.note')).toContainText(lang === "en" ? "a person decides again" : "由人用最新證據重新判斷");
      await expect(hold.locator('.note')).toContainText(lang === "en" ? "payment terms" : "帳期");
      expect(await hold.locator(':scope > *').evaluateAll((nodes) => nodes.map((node) => node.className).filter((name) => /stale|after-revb-title|after-revb|sample-boundary|note/.test(name)))).toEqual(["stale", "after-revb-title", "cols after-revb", "sample-boundary", "note"]);
      expect(await hold.innerText()).not.toMatch(lang === "en" ? /sample (has )?(passed|approved|confirmed)/i : /樣品(已通過|已確認|已核准)/);
      await expect(page.locator('[data-ev="handover"] .box')).toHaveCount(3);
      await expect(page.locator('[data-ev="handover"] .quote')).toBeVisible();
      // honest labelling: example data, no results claims
      await expect(page.locator(".tag")).toContainText(lang === "en" ? "example data" : "範例資料");
      await expect(page.locator(".boundary")).toContainText(lang === "en" ? "not a real customer" : "不是真實客戶");
      const text = await page.locator("main").innerText();
      expect(text).not.toMatch(FORBIDDEN);
      expect(text).not.toMatch(/付款接受|payment acceptance/i);
      // links keep the language and the original walkthrough is still reachable
      await expect(page.locator("#full")).toHaveAttribute("href", `/prototype/garage-rfq-workflow-001/?lang=${lang}`);
      // nothing overflows and nothing is clipped sideways
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }
}

test("90-second read: the language switch changes every part and the two languages carry the same structure", async ({ page }) => {
  await page.goto(`${base}?lang=zh`);
  const shape = async () => page.evaluate(() => ({ ev: document.querySelectorAll("#path > .ev").length, lis: [...document.querySelectorAll("#path li")].length, boxes: document.querySelectorAll(".box").length, gaps: document.querySelectorAll(".gaps li").length }));
  const zh = await shape();
  await page.locator('.lang button[data-lang="en"]').click();
  await expect(page.locator("h1")).toHaveText("Should this overseas order be quoted right now?");
  expect(await shape()).toEqual(zh);
  await expect(page).toHaveURL(/lang=en/);
});

for (const lang of ["zh", "en"]) {
  test(`90-second read ${lang}: the clock shows how the first decision went stale, finished at once and replayable`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}?lang=${lang}`);
    // read without clicking: four stops in order, the first decision already stamped stale, nothing hidden
    await expect(page.locator("#stops .stop")).toHaveCount(4);
    expect(await page.locator("#stops .stop").evaluateAll((items) => items.map((item) => item.className.split(" ")[1]))).toEqual(["ok", "new", "hold", "next"]);
    await expect(page.locator("#stops .stop.gone")).toHaveCount(1);
    await expect(page.locator("#stops .stop.wait")).toHaveCount(0);
    await expect(page.locator("#stops .stop").first().locator(".chip")).toHaveText(lang === "en" ? "Quote ready" : "可報價");
    await expect(page.locator("#stops .stop.hold .chip")).toHaveText(lang === "en" ? "Conditional hold" : "有條件暫緩");
    await expect(page.locator("#stops .stamp")).toBeVisible();
    // the clock must not disturb the evidence below it: still three pieces, in order
    expect(await page.locator("#path > .ev").evaluateAll((items) => items.map((item) => item.dataset.ev))).toEqual(["judgment", "hold", "handover"]);
    // replay: the stops wait, then come one at a time, the stamp lands on "now"
    await page.locator("#replay").click();
    await expect(page.locator("#replay")).toHaveText(lang === "en" ? "■ Skip to the result" : "■ 跳過，看結果");
    await expect(page.locator("#stops .stop.wait")).toHaveCount(3, { timeout: 5000 }); // the first stop is on, the rest wait
    await expect(page.locator("#stops .stop.gone")).toHaveCount(0);
    await expect(page.locator("#stops .stop.hold.wait")).toHaveCount(1);
    // skipping shows everything again, with the old decision stamped
    await page.locator("#replay").click();
    await expect(page.locator("#stops .stop.wait")).toHaveCount(0);
    await expect(page.locator("#stops .stop.gone")).toHaveCount(1);
    await expect(page.locator("#replay")).toHaveText(lang === "en" ? "▶ Replay this morning" : "▶ 重播這個早上");
    // a language switch in the middle of a replay stops it and rebuilds the clock
    await page.locator("#replay").click();
    await page.locator(`.lang button[data-lang="${lang === "en" ? "zh" : "en"}"]`).click();
    await expect(page.locator("#stops .stop.wait")).toHaveCount(0);
    await expect(page.locator("#stops .stop")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
  });
}

test("home: the Garage has an entry to the 90-second read, in both languages", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto(`/?lang=${lang}#garage`);
    const link = page.locator(`#garage a[href="/prototype/rfq-90-seconds/?lang=${lang}"]`).first();
    await expect(link).toHaveCount(1);
    await expect(link).toBeVisible();
  }
});
