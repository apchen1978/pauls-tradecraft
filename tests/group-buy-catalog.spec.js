import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const shots = join(tmpdir(), "group-buy-catalog-2026-12-08");
const pageUrl = (lang) => `/prototype/group-buy-catalog/?lang=${lang}`;
const ready = (page) => page.waitForFunction(() => typeof S !== "undefined" && S.items.length === 8 && document.querySelectorAll(".page-canvas").length >= 4);

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`group-buy catalog ${lang} ${width}: samples, pages, tidy, layout`, async ({ page }) => {
    const errors = [], external = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("request", (r) => { const u = new URL(r.url()); if (u.hostname !== "127.0.0.1" && u.hostname !== "localhost") external.push(r.url()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(pageUrl(lang));
    await expect(page.locator("h1")).toHaveText(lang === "zh" ? "團購圖冊產生器" : "Group-Buy Catalog Maker");
    await ready(page);
    // 8 samples, 4 per page => cover + 2 product pages + order list
    expect(await page.locator(".page-canvas").count()).toBe(4);
    // tidy really evens out brightness
    const sp = await page.locator("#spread").evaluate((e) => [Number(e.dataset.before), Number(e.dataset.after)]);
    expect(sp[0]).toBeGreaterThan(15);
    expect(sp[1]).toBeLessThan(sp[0] * 0.4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: join(shots, `${lang}-${width}.png`), fullPage: true });
  });
}

test("six per page changes the page count; ratio keeps every tile the same size", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  await page.locator('[data-per="6"]').click();
  await expect(page.locator(".page-canvas")).toHaveCount(2 + Math.ceil(8 / 6));
  for (const [ratio, label] of [["1", "1:1"], ["1.3333", "4:3"], ["0.75", "3:4"]]) {
    await page.locator(`[data-ratio="${ratio}"]`).click();
    await expect(page.locator(`[data-ratio="${ratio}"]`)).toHaveAttribute("aria-pressed", "true");
    const dims = await page.evaluate(() => S.items.map((i) => { const c = tile(i, true); return c.width + "x" + c.height; }));
    expect(new Set(dims).size, `${label} tiles share one size`).toBe(1);
  }
});

test("before and after look different, and a long name is cut to fit", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  const diff = await page.evaluate(() => {
    const a = document.getElementById("cmp-before"), b = document.getElementById("cmp-after");
    const da = a.getContext("2d").getImageData(0, 0, a.width, a.height).data, db = b.getContext("2d").getImageData(0, 0, b.width, b.height).data;
    let s = 0, n = 0; for (let i = 0; i < da.length; i += 16) { s += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]); n++; }
    return s / n;
  });
  expect(diff).toBeGreaterThan(3);
  const w = await page.evaluate(() => { const c = document.createElement("canvas").getContext("2d"); c.font = "700 34px sans-serif"; return c.measureText(fit(c, "很長的品名".repeat(30), 300)).width; });
  expect(w).toBeLessThanOrEqual(300);
});

test("empty price and non-numeric price never produce NaN; clearing shows a friendly empty state", async ({ page }) => {
  await page.goto(pageUrl("en"));
  await ready(page);
  const out = await page.evaluate(() => { const it = S.items[0]; const r = []; for (const v of ["", "abc", "-5", "1200"]) { it.price = v; r.push(price(it)); } return r; });
  expect(out.join("|")).not.toMatch(/NaN|Infinity/);
  await page.locator("#clear").click();
  await expect(page.locator("#pages .hint")).toContainText("No products yet");
});

test("an unsupported file is refused with a clear message, and photos stay local", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  await page.setInputFiles("#files", { name: "photo.heic", mimeType: "image/heic", buffer: Buffer.from("not an image") });
  await expect(page.locator("#status")).toContainText("這個格式瀏覽器打不開");
  const storage = await page.evaluate(() => localStorage.length + sessionStorage.length);
  expect(storage).toBe(0);
});

test("print media keeps only the catalog pages", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".editor")).toBeHidden();
  await expect(page.locator("h1")).toBeHidden();
  await expect(page.locator(".page-canvas").first()).toBeVisible();
  const size = await page.locator(".page-canvas").first().evaluate((c) => { const r = c.getBoundingClientRect(); return r.height / r.width; });
  expect(size).toBeGreaterThan(1.38);
  expect(size).toBeLessThan(1.45);
});
