import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const ROOT = resolvePath(fileURLToPath(new URL("../prototype/trade-street", import.meta.url)));
const PUBLIC_ROOT = resolvePath(fileURLToPath(new URL("../public", import.meta.url)));
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webp": "image/webp" };
let server;
let base;

test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    let file = resolvePath(join(ROOT, pathname));
    let root = ROOT;
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file) || statSync(file).isDirectory()) {
      file = resolvePath(join(PUBLIC_ROOT, pathname));
      root = PUBLIC_ROOT;
    }
    if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
  await new Promise((done) => server.close(done));
});

const fxTransform = (page) => page.evaluate(() => getComputedStyle(document.querySelector(".fx-a")).transform);

for (const width of [390, 1440]) {
  test.describe(`water glints at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test("the glints turn on once the mask has loaded, are decoration only, and really move", async ({ page }) => {
      const problems = [];
      page.on("pageerror", (error) => problems.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await expect(page.locator("#sea-fx")).toHaveAttribute("aria-hidden", "true");
      await expect(page.locator("#sea-fx")).toHaveCSS("pointer-events", "none");
      // same size as the picture, so the mask lines up with the water
      const sizes = await page.evaluate(() => ({ fx: [document.getElementById("sea-fx").offsetWidth, document.getElementById("sea-fx").offsetHeight], inner: [document.getElementById("map-inner").offsetWidth, document.getElementById("map-inner").offsetHeight] }));
      expect(sizes.fx).toEqual(sizes.inner);
      const first = await fxTransform(page);
      await page.waitForTimeout(1500);
      const second = await fxTransform(page);
      expect(second).not.toBe(first);
      expect(problems).toEqual([]);
    });

    test("the stops are still tappable with the glints on, and the glints follow the map while playing", async ({ page }) => {
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await page.locator('#hotspots .hot[data-station="8"]').click();
      await expect(page.locator("#preview")).toBeVisible();
      await page.locator("#preview-close").click();
      await page.locator("#start").click();
      await expect(page.locator("#map-stage.playing")).toBeVisible();
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      const sizes = await page.evaluate(() => ({ fx: [document.getElementById("sea-fx").offsetWidth, document.getElementById("sea-fx").offsetHeight], inner: [document.getElementById("map-inner").offsetWidth, document.getElementById("map-inner").offsetHeight] }));
      expect(sizes.fx).toEqual(sizes.inner);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("for visitors who want less motion, the glints are off", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await expect(page.locator("#sea-fx")).toBeHidden();
    });

    test("if the mask cannot load, the glints stay off so they never spill onto the land", async ({ page }) => {
      await page.route("**/assets/sea-mask-*.webp", (route) => route.abort());
      await page.goto(`${base}/index.html?lang=zh`);
      await page.waitForTimeout(800);
      await expect(page.locator("#map-stage")).not.toHaveClass(/fx-ready/);
      await expect(page.locator("#sea-fx")).toBeHidden();
      // the game itself still works
      await page.locator("#start").click();
      await expect(page.locator("#play")).toBeVisible();
    });

    test("the sky effects (sun, cloud shadows, chimney smoke, gulls) are decoration only and really move", async ({ page }) => {
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await expect(page.locator("#sky-fx")).toHaveAttribute("aria-hidden", "true");
      await expect(page.locator("#sky-fx")).toHaveCSS("pointer-events", "none");
      await expect(page.locator("#sky-fx .gull")).toHaveCount(3);
      await expect(page.locator("#sky-fx .smoke")).toHaveCount(3);
      await expect(page.locator("#sky-fx .shade")).toHaveCount(2);
      const sample = () => page.evaluate(() => ["#sky-fx .shade-a", "#sky-fx .smoke-a", "#sky-fx .gull-a"].map((q) => getComputedStyle(document.querySelector(q)).transform));
      const first = await sample();
      await page.waitForTimeout(1600);
      const second = await sample();
      expect(second[0]).not.toBe(first[0]);
      expect(second[1]).not.toBe(first[1]);
      expect(second[2]).not.toBe(first[2]);
      // same size as the picture, so the percentages line up with the buildings and the sky
      const sizes = await page.evaluate(() => ({ fx: [document.getElementById("sky-fx").offsetWidth, document.getElementById("sky-fx").offsetHeight], inner: [document.getElementById("map-inner").offsetWidth, document.getElementById("map-inner").offsetHeight] }));
      expect(sizes.fx).toEqual(sizes.inner);
    });

    test("for visitors who want less motion, the sky effects are off too; and they pause off screen", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await expect(page.locator("#sky-fx")).toBeHidden();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(page.locator("#sky-fx")).toBeVisible();
      await page.evaluate(() => { document.body.style.minHeight = "6000px"; window.scrollTo(0, 4000); });
      await expect(page.locator("#map-stage")).toHaveClass(/idle/, { timeout: 4000 });
      await expect(page.locator("#sky-fx .smoke-a")).toHaveCSS("animation-play-state", /paused/);
    });

    test("the glints pause while the map is off screen", async ({ page }) => {
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/fx-ready/);
      await page.locator("#start").scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(() => { document.body.style.minHeight = "6000px"; window.scrollTo(0, 4000); });
      await expect(page.locator("#map-stage")).toHaveClass(/idle/, { timeout: 4000 });
      await expect(page.locator(".fx-a")).toHaveCSS("animation-play-state", /paused/);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(page.locator("#map-stage")).not.toHaveClass(/idle/, { timeout: 4000 });
    });
  });
}

for (const width of [390, 1440]) {
  test.describe(`layered map at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test("once every layer picture has loaded the plate and seven layers show, clouds, trucks and the container move, nothing blocks the stops", async ({ page }) => {
      const problems = [];
      page.on("pageerror", (error) => problems.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/layers-ready/);
      await expect(page.locator("#layer-fx")).toHaveAttribute("aria-hidden", "true");
      await expect(page.locator("#layer-fx")).toHaveCSS("pointer-events", "none");
      await expect(page.locator("#layer-fx img.sprite")).toHaveCount(7);
      const sizes = await page.evaluate(() => ({ fx: [document.getElementById("layer-fx").offsetWidth, document.getElementById("layer-fx").offsetHeight], inner: [document.getElementById("map-inner").offsetWidth, document.getElementById("map-inner").offsetHeight] }));
      expect(sizes.fx).toEqual(sizes.inner);
      const read = () => page.evaluate(() => ["cloud-a", "crane-container", "far-ship", "truck-a", "truck-b"].map((id) => getComputedStyle(document.querySelector(`#layer-fx .${id}`)).transform).join("|"));
      const first = await read();
      await page.waitForTimeout(1500);
      expect(await read()).not.toBe(first);
      await page.locator('#hotspots .hot[data-station="9"]').click();
      await expect(page.locator("#preview")).toBeVisible();
      expect(problems).toEqual([]);
    });

    test("with less motion the layers still show, standing still", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/layers-ready/);
      await expect(page.locator("#layer-fx .cloud-a")).toHaveCSS("animation-name", "none");
      await expect(page.locator("#layer-fx .crane-container")).toHaveCSS("animation-name", "none");
    });

    test("if one layer picture fails to load the approved whole map stays and nothing is half-drawn", async ({ page }) => {
      await page.route("**/assets/layers/*far-ship.webp", (route) => route.abort());
      await page.goto(`${base}/index.html?lang=zh`);
      await page.waitForTimeout(1500);
      await expect(page.locator("#map-stage")).not.toHaveClass(/layers-ready/);
      await expect(page.locator("#layer-fx")).toBeHidden();
      await expect(page.locator("#map-stage")).toHaveClass(/map-settled/);
      await expect(page.locator("#map-img")).toBeVisible();
      await expect(page.locator("#map-img")).toHaveAttribute("src", /trade-street-map\.webp$/);
    });

    test("if the plate itself fails to load the approved whole map takes over", async ({ page }) => {
      await page.route("**/assets/layers/*-plate.webp", (route) => route.abort());
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/map-settled/, { timeout: 4000 });
      await expect(page.locator("#map-stage")).not.toHaveClass(/layers-ready/);
      await expect(page.locator("#map-img")).toBeVisible();
      await expect(page.locator("#map-img")).toHaveJSProperty("complete", true);
      expect(await page.locator("#map-img").evaluate((n) => n.naturalWidth)).toBeGreaterThan(0);
    });

    test("the map is fetched once: the approved whole map is not downloaded when the layers work", async ({ page }) => {
      const fetched = [];
      page.on("request", (request) => { if (/trade-street-map/.test(request.url())) fetched.push(request.url()); });
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/layers-ready/);
      expect(fetched).toEqual([]);
    });

    test("the layers pause while the map is off screen", async ({ page }) => {
      await page.goto(`${base}/index.html?lang=zh`);
      await expect(page.locator("#map-stage")).toHaveClass(/layers-ready/);
      await page.evaluate(() => { document.body.style.minHeight = "6000px"; window.scrollTo(0, 4000); });
      await expect(page.locator("#map-stage")).toHaveClass(/idle/, { timeout: 4000 });
      await expect(page.locator("#layer-fx .cloud-a")).toHaveCSS("animation-play-state", /paused/);
    });
  });
}
