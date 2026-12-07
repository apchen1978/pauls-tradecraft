import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// The page lives in prototype/four-pitches/ and is copied into dist by the deploy workflow, so the preview server of the other specs does not have it:
// serve the repository folder directly.
const ROOT = resolve(".");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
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
  base = `http://127.0.0.1:${server.address().port}/prototype/four-pitches/`;
});
test.afterAll(() => server.close());

for (const lang of ["zh", "en"]) {
  test(`four pitches ${lang}: the facts never change, every listener gets a different opening, proof and ask`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400 && !/favicon/.test(response.url())) problems.push(`${response.status()} ${response.url()}`); }); // the plain test server has no favicon
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}?lang=${lang}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "zh-Hant");
    const tabs = page.locator("#tabs .tab");
    await expect(tabs).toHaveCount(4);
    const facts = await page.locator("#facts .fact").evaluateAll((items) => items.map((item) => item.textContent.replace(/^\d+/, "").trim()));
    expect(facts).toHaveLength(6);
    const seen = { heading: new Set(), cta: new Set(), opening: new Set(), proof: new Set(), usedSets: new Set() };
    for (let i = 0; i < 4; i++) {
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
      await expect(page.locator("#pitch")).toHaveAttribute("aria-labelledby", `tab-${i}`);
      // the fact sheet is the same six facts, every time
      const same = await page.locator("#facts .fact").evaluateAll((items) => items.map((item) => item.textContent.replace(/^\d+/, "").trim()));
      expect(same).toEqual(facts);
      const used = await page.locator("#facts .fact").evaluateAll((items) => items.map((item) => item.dataset.used));
      expect(used.filter((flag) => flag === "true").length).toBeGreaterThanOrEqual(3);
      seen.usedSets.add(used.join());
      seen.heading.add(await page.locator("#pitch h2").innerText());
      seen.cta.add(await page.locator("#pitch .ask").innerText());
      const rows = await page.locator("#changed .change dd").allInnerTexts();
      expect(rows).toHaveLength(3);
      seen.opening.add(rows[0]); seen.proof.add(rows[1]);
      await expect(page.locator("#pitch li")).toHaveCount(3);
      await expect(page.locator("#pitch svg")).toHaveCount(1);
    }
    for (const key of Object.keys(seen)) expect(seen[key].size, key).toBe(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("four pitches: the address picks the language and the listener, the arrow keys move between listeners, and the language toggle rewrites the page", async ({ page }) => {
  await page.goto(`${base}?lang=en&for=2`);
  await expect(page.locator("#tab-2")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#pitch h2")).toContainText("afternoon light");
  await page.locator("#tab-2").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-3")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tab-3")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.locator("#tab-0")).toHaveAttribute("aria-selected", "true");
  await page.locator('.lang button[data-lang="zh"]').click();
  await expect(page.locator("#tab-0")).toContainText("經銷商");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  expect(page.url()).toContain("lang=zh");
  // every claim in the pitches comes from the six facts: no invented numbers or certificates
  const text = await page.locator("#pitch").innerText();
  expect(text).not.toMatch(/ISO|CE\b|%|認證通過|certified/i);
});

test("the Digital Garage lists the Four Pitches card and keeps the language in its link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?lang=en");
  const link = page.locator('#garage a[href^="/prototype/four-pitches/"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/prototype/four-pitches/?lang=en");
  await expect(page.locator("#garage article", { has: page.locator('a[href^="/prototype/four-pitches/"]') })).toContainText("Four Pitches");
});
