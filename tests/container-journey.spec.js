import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

// The shared preview only serves what vite builds; the deploy copies prototype/ in. Like connected-works.spec.js, this spec
// maps the same two roots itself so the 12 steps page can be read the way a visitor reads it.
const REPO = resolvePath(fileURLToPath(new URL("..", import.meta.url)));
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".webp": "image/webp", ".png": "image/png" };
let server;
let base;

function locate(pathname) {
  const clean = decodeURIComponent(pathname);
  const root = clean.startsWith("/prototype/") && existsSync(join(REPO, clean)) ? REPO : join(REPO, "public");
  let file = resolvePath(join(root, clean));
  if (!file.startsWith(root)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : null;
}

test.beforeAll(async () => {
  server = createServer((req, res) => {
    const file = locate(new URL(req.url || "/", "http://localhost").pathname);
    if (!file) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
  await new Promise((done) => server.close(done));
});

for (const [width, height, lang] of [[390, 844, "zh"], [320, 700, "en"], [1280, 900, "en"]]) {
  test(`the container walks the twelve steps one at a time · ${width} ${lang}`, async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${base}/prototype/one-container-12-steps/?lang=${lang}`);
    for (let i = 1; i <= 12; i++) {
      await expect(page.locator("#stepNo b")).toHaveText(lang === "zh" ? `第 ${i} / 12 步` : `Step ${i} of 12`);
      await expect(page.locator(".step:visible")).toHaveCount(1);
      await expect(page.locator(".step:visible .num")).toHaveText(String(i));
      // The container stays inside the picture at every stop.
      const [box, scene] = [await page.locator(".box").boundingBox(), await page.locator("#scene").boundingBox()];
      expect(box.x).toBeGreaterThanOrEqual(scene.x - 1); expect(box.x + box.width).toBeLessThanOrEqual(scene.x + scene.width + 1);
      expect(box.y).toBeGreaterThan(scene.y); expect(box.y + box.height).toBeLessThan(scene.y + scene.height);
      if (i < 12) await page.locator('[data-step="1"]').click();
    }
    await expect(page.locator('#walkNav a[href="#plan"]')).toBeVisible();
    await page.locator('[data-step="-1"]').click();
    await expect(page.locator(".step:visible .num")).toHaveText("11");
    await page.locator('[data-all="1"]').click();
    await expect(page.locator(".step:visible")).toHaveCount(12);
    await page.locator('[data-all="0"]').click();
    await expect(page.locator(".step:visible .num")).toHaveText("11");
    for (const b of await page.locator("main button:visible, main .jump a, #plan input").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("the dates count back from the forwarder's notice, and a late factory loses the ship", async ({ page }) => {
  await page.goto(`${base}/prototype/one-container-12-steps/?lang=zh`);
  await expect(page.locator("#plan em:not(.mine)[data-tag]")).toHaveCount(3);
  await page.locator("#p-sail").fill("2030-06-20");
  // Samples follow the sailing until they are typed over.
  await expect(page.locator("#p-port")).toHaveValue("2030-06-17");
  await page.locator("#p-port").fill("2030-06-18");
  await page.locator("#p-sail").fill("2030-06-21");
  await expect(page.locator("#p-port")).toHaveValue("2030-06-18");
  await expect(page.locator('[data-tag="port"]')).toHaveText("你填的");
  await expect(page.locator(".answer p")).toHaveText("貨最晚 6/14（五） 做好");
  await page.locator("#late").fill("2");
  await expect(page.locator("#lateOut")).toContainText("一天緩衝都不剩");
  await page.locator("#late").fill("3");
  await expect(page.locator("#lateOut")).toContainText("這班船趕不上了");
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator("[data-ics]").click()]);
  expect(file.suggestedFilename()).toBe("container-dates.ics");
  // Another language keeps the dates and the step.
  await page.locator('[data-step="1"]').click();
  await page.locator('.lang button[data-lang="en"]').click();
  await expect(page.locator(".answer p")).toHaveText("Goods ready by Fri 14 Jun");
  await expect(page.locator("#stepNo b")).toHaveText("Step 2 of 12");
  expect(await page.locator("#plan").innerText()).not.toMatch(/[\u4e00-\u9fff]/);
  await page.locator("#p-buffer").fill("");
  await expect(page.locator("#planOut .alert")).toBeVisible();
  await expect(page.locator(".answer")).toHaveCount(0);
});
