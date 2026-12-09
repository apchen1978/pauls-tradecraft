import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// prototype/launch-plan/ is copied into dist by the deploy workflow, so serve the repository folder directly (same approach as the other marketing demos).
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
  base = `http://127.0.0.1:${server.address().port}/prototype/launch-plan/`;
});
test.afterAll(() => server.close());

const pick = (page, phase, id) => page.locator(`.ch[data-phase="${phase}"][data-ch="${id}"]`).click();
const flags = (page) => page.locator("#check .flag").evaluateAll((items) => items.map((item) => item.dataset.flag));

for (const lang of ["zh", "en"]) {
  test(`launch plan ${lang}: the example plans hold, and each rule fires for the plan that breaks it`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400 && !/favicon/.test(response.url())) problems.push(`${response.status()} ${response.url()}`); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}?lang=${lang}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "zh-Hant");
    await expect(page.locator(".phase")).toHaveCount(3);
    await expect(page.locator(".phase").first().locator(".ch")).toHaveCount(8);
    // an empty plan asks you to start; nothing is flagged yet
    expect(await flags(page)).toEqual([]);

    // both example plans are free of holes
    for (const who of ["dealer", "home"]) {
      await page.locator(`.tab[data-aud="${who}"]`).click();
      await page.locator("#load").click();
      expect(await flags(page), `${who} example`).toEqual(["ok"]);
    }

    // ads in phase 1 with nothing else: no place to land, ads too early, a weak fit for distributors, nobody follows up
    await page.locator(`.tab[data-aud="dealer"]`).click();
    await page.locator("#clear").click();
    await pick(page, 0, "ads");
    expect(await flags(page)).toEqual(expect.arrayContaining(["hubLate", "adsEarly", "lowFit", "noFollow"]));
    // the product page in the same phase is enough to land people
    await pick(page, 0, "hub");
    expect(await flags(page)).not.toContain("hubLate");
    // a page that comes later than the first outreach is too late
    await page.locator("#clear").click();
    await pick(page, 0, "li"); await pick(page, 1, "hub");
    expect(await flags(page)).toContain("hubLate");

    // overload and scatter: four channels in one phase need 8 hours a week
    await page.locator("#clear").click();
    for (const id of ["hub", "li", "email", "kit"]) await pick(page, 0, id);
    const found = await flags(page);
    expect(found).toEqual(expect.arrayContaining(["over", "scatter"]));
    await expect(page.locator('.phase[data-phase="0"] .gauge .over')).toHaveCount(1);

    // the whole budget: two trade shows and a sample kit are 8 units against 6
    await page.locator("#clear").click();
    await pick(page, 0, "hub"); await pick(page, 1, "fair"); await pick(page, 2, "fair"); await pick(page, 2, "kit");
    expect(await flags(page)).toContain("overBudget");

    // the same channel fits one audience and not the other
    await page.locator("#clear").click();
    await pick(page, 0, "hub"); await pick(page, 1, "social"); await pick(page, 2, "email");
    expect(await flags(page)).toContain("lowFit"); // distributors
    await page.locator('.tab[data-aud="home"]').click();
    expect(await flags(page)).not.toContain("lowFit");

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}

test("launch plan: the address picks the audience, the language toggle rewrites the page, and nothing promises a result", async ({ page }) => {
  await page.goto(`${base}?lang=en&for=home`);
  await expect(page.locator('.tab[data-aud="home"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#load").click();
  await page.locator('.lang button[data-lang="zh"]').click();
  await expect(page.locator(".phase .days").first()).toContainText("第 1–30 天");
  expect(page.url()).toContain("lang=zh");
  expect(await flags(page)).toEqual(["ok"]);
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/ROI|guarantee|保證成效|平均成效/i);
  await expect(page.locator("#boundary")).toContainText("虛擬");
  expect(await page.locator("body").innerText()).not.toMatch(/虛構/);
  expect(await page.content()).not.toMatch(/虛構|fictional/i);
});

test("the Digital Garage lists Ninety Days with a marketing lens and the language in its link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?lang=en");
  const link = page.locator('#garage a[href^="/prototype/launch-plan/"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/prototype/launch-plan/?lang=en");
  const card = page.locator("#garage article", { has: page.locator('a[href^="/prototype/launch-plan/"]') });
  await expect(card).toContainText("Marketing lens");
});
