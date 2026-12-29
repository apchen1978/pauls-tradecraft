import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// The page lives in /prototype and is copied beside /public when the site is deployed, so this serves both.
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".webp": "image/webp" };
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname); if (path.endsWith("/")) path += "index.html";
    const file = [resolve("public", `.${path}`), resolve(`.${path}`)].find((f) => existsSync(f) && !statSync(f).isDirectory());
    if (!file) { res.statusCode = 404; return res.end(); }
    res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream"); res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/prototype/worth-reading/`;
});
test.afterAll(() => server.close());

const tidy = async (page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  for (const b of await page.locator("main button:visible, .lang button, main summary").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
};
for (const [width, height, lang] of [[390, 844, "zh"], [320, 700, "en"], [1280, 850, "en"]]) {
  test(`eight letters, three opened, then the visitor's own · ${width} ${lang}`, async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${base}?lang=${lang}`);
    await tidy(page);
    await page.locator('.go[data-go="inbox"]').click();
    await expect(page.locator("[data-pick]")).toHaveCount(8);
    // The list keeps the page margin, and the bar's button stays on one line.
    expect((await page.locator(".list").boundingBox()).x).toBeGreaterThanOrEqual(18);
    expect((await page.locator(".bar .go").boundingBox()).height).toBeLessThan(64);
    await expect(page.locator(".bar .go")).toBeDisabled();
    for (const id of ["leo", "omar", "mei", "coop"]) await page.locator(`[data-pick="${id}"]`).click();
    await expect(page.locator("[data-pick][aria-pressed=true]")).toHaveCount(3);
    await expect(page.locator('[data-pick="coop"]')).toHaveAttribute("aria-pressed", "false");
    await tidy(page);
    await page.locator(".bar .go").click();
    for (let i = 0; i < 3; i++) { await tidy(page); await page.locator('[data-act="reply"]').click(); }
    await expect(page.locator("h1")).toHaveText(lang === "zh" ? "開了三封，三封都值得" : "Three opened, three worth it");
    await expect(page.locator("details")).toHaveCount(8);
    await tidy(page);
    if (lang === "en") expect(await page.locator("main").innerText()).not.toMatch(/[\u4e00-\u9fff]/);
    await page.locator('.go[data-go="own"]').click();
    await page.locator("#subject").fill("Hello <b>you</b>");
    await page.locator("#body").fill('Dear Sir/Madam, <img src=x onerror="throw 1"> good quality');
    await expect(page.locator("#reading img, #reading .peek b b")).toHaveCount(0);
    await expect(page.locator(".marked mark.empty")).toHaveCount(2);
    await page.locator('[data-try="leo"]').click();
    await expect(page.locator(".checks .has")).toHaveCount(7);
    await tidy(page);
    expect(errors).toEqual([]);
  });
}
test("the language can change halfway without losing the choices or the letter", async ({ page }) => {
  await page.goto(`${base}?lang=zh`);
  await page.locator('.go[data-go="inbox"]').click();
  await page.locator('[data-pick="leo"]').click();
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator('[data-pick="leo"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/lang=en/);
  await page.goto(`${base}?lang=en#mine`); await page.reload();
  await page.locator("#body").fill("I saw your oak shelves.");
  await page.locator('[data-lang="zh"]').click();
  await expect(page.locator("#body")).toHaveValue("I saw your oak shelves.");
  await expect(page.locator(".portfolio-return")).toHaveAttribute("href", /lang=zh/);
});
