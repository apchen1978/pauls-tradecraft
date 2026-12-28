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

test("the 12 steps page has a journey rail that follows the reader, jumps on tap and speaks both languages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/prototype/one-container-12-steps/?lang=zh`);
  const rail = page.locator("#rail");
  await expect(rail).toHaveCount(1);
  await expect(page.locator(".rail-dot")).toHaveCount(12);
  await expect(page.locator(".rail-no")).toHaveText("第 1 / 12 步");

  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.evaluate(() => document.querySelector('.step[data-i="5"]').scrollIntoView({ block: "start" }));
  await expect(page.locator(".rail-no")).toHaveText("第 6 / 12 步");
  await expect(page.locator(".rail-t")).toHaveText("重櫃進港");
  await expect(page.locator('.rail-dot[data-i="5"]')).toHaveAttribute("aria-current", "step");
  await expect(page.locator('.step[data-i="5"]')).toHaveClass(/\bon\b/);
  expect(await rail.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);

  await page.locator('.rail-dot[data-i="2"]').click();
  await expect(page.locator(".rail-no")).toHaveText("第 3 / 12 步");

  await page.locator('.lang button[data-lang="en"]').click();
  await expect(page.locator(".rail-no")).toContainText("Step 3 of 12");
  await expect(page.locator("#rail")).toHaveAttribute("aria-label", /Progress through the 12 steps/);

  // after the last step the rail lets go of the screen, and nothing sticks out sideways
  await page.evaluate(() => document.querySelector("#cutoffs").scrollIntoView());
  await expect.poll(() => rail.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
