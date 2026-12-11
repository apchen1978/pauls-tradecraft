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

const SET_CASES = [
  ["plants", 6, { zh: "陶盆多肉", en: "Potted succulent" }],
  ["stationery", 6, { zh: "手帳本", en: "Planner notebook" }],
  ["accessories", 6, { zh: "絲巾", en: "Silk scarf" }],
  ["home", 8, { zh: "手作香氛蠟燭", en: "Hand-poured scented candle" }],
];
for (const lang of ["zh", "en"]) {
  test(`sample sets ${lang}: each set loads, is localised, evens out brightness, and fits 390px`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(pageUrl(lang));
    await ready(page);
    await expect(page.locator('#sets [data-set="home"]')).toHaveAttribute("aria-pressed", "true");
    for (const [set, count, first] of SET_CASES) {
      await page.locator(`#sets [data-set="${set}"]`).click();
      await page.waitForFunction((k) => S.set === k && S.items.length > 0 && document.querySelectorAll(".page-canvas").length >= 3, set);
      await expect(page.locator(`#sets [data-set="${set}"]`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('#sets [aria-pressed="true"]')).toHaveCount(1);
      const info = await page.evaluate(() => ({ n: S.items.length, first: nameOf(S.items[0]), pages: document.querySelectorAll(".page-canvas").length, sp: [Number(document.getElementById("spread").dataset.before), Number(document.getElementById("spread").dataset.after)], demo: S.items.every((i) => i.demo), allNamed: S.items.every((i) => nameOf(i) && specOf(i) && price(i)) }));
      expect(info.n).toBe(count);
      expect(info.first).toBe(first[lang]);
      expect(info.pages).toBe(2 + Math.ceil(count / 4));
      expect(info.demo).toBe(true);
      expect(info.allNamed).toBe(true);
      expect(info.sp[0]).toBeGreaterThan(15);
      expect(info.sp[1], `${set} brightness spread`).toBeLessThan(info.sp[0] * 0.4);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }
    expect(errors).toEqual([]);
  });
}

test("choosing your own photos clears the sample set highlight", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  await page.locator("#clear").click();
  await expect(page.locator('#sets [aria-pressed="true"]')).toHaveCount(0);
  await page.locator('#sets [data-set="stationery"]').click();
  await page.waitForFunction(() => S.set === "stationery" && S.items.length === 6);
  await expect(page.locator('#sets [data-set="stationery"]')).toHaveAttribute("aria-pressed", "true");
});

test("LINE/IG square images, +1 order text with pickup, shipping, deadline and contact, order list quantity column", async ({ page }) => {
  await page.goto(pageUrl("zh"));
  await ready(page);
  await page.locator('#outs [data-out="sq"]').click();
  await expect(page.locator("#squares")).toBeVisible();
  await expect(page.locator("#pages")).toBeHidden();
  const dims = () => page.locator("#squares canvas").evaluateAll((cs) => cs.map((c) => [c.width, c.height]));
  expect((await dims())[0]).toEqual([1080, 1080]);
  expect((await dims()).length).toBe(2); // 8 sample items, 4 per image
  await page.locator('#sqper [data-sqper="6"]').click();
  await expect.poll(async () => (await dims()).length).toBe(2); // 6 + 2
  await page.locator('#sqfmt [data-fmt="45"]').click();
  await expect.poll(async () => (await dims())[0]).toEqual([1080, 1350]);
  await page.locator("#pickup").fill("週六下午到店取貨");
  await page.locator("#shipping").fill("宅配運費 NT$100");
  await page.locator("#contact").fill("示範：LINE @demo-host");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#copy").click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  for (const part of ["週六下午到店取貨", "宅配運費 NT$100", "示範：LINE @demo-host", "接龍", "截止"]) expect(text).toContain(part);
  // an uploaded photo gets an editable placeholder name, never its file name
  await page.setInputFiles("#files", { name: "IMG_1234.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") });
  await page.waitForFunction(() => S.items.length === 1);
  await page.locator("#copy").click();
  const own = await page.evaluate(() => navigator.clipboard.readText());
  expect(own).not.toContain("IMG_1234");
  expect(own).toContain("商品 1");
  await page.locator("#contact-demo").click();
  await expect(page.locator("#contact-note")).toBeVisible();
  expect(await page.locator("a[href*='contact']").count()).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
