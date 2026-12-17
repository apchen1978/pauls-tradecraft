import { expect, test } from "@playwright/test";

// Paul 2026-12-17: the 中/EN toggle now writes the language into the URL, so refresh / bookmark / a shared link
// keeps the language the visitor picked. EN → ?lang=en ; 中文 → the lang param is removed (zh is the default).
// Other query params and the #hash must survive; the toggle uses replaceState (no extra history entry).

// The Chinese line-breaking helper adds zero-width spaces between words; strip them before comparing copy.
const plain = (s) => s.replace(/\u200b/g, "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

test("language toggle: EN adds ?lang=en and survives reload; back to 中文 removes it and stays Chinese", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator("header .portfolio-lang");
  const h1 = page.locator("section#top h1");
  await expect(toggle.locator(".is-current")).toHaveText("中");

  await toggle.click();
  await expect(toggle.locator(".is-current")).toHaveText("EN");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(new URL(page.url()).searchParams.get("lang")).toBe("en");
  expect(plain(await h1.innerText())).toContain("International sales judgment");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(toggle.locator(".is-current")).toHaveText("EN");
  expect(plain(await h1.innerText())).toContain("International sales judgment");

  await toggle.click();
  await expect(toggle.locator(".is-current")).toHaveText("中");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  expect(new URL(page.url()).searchParams.get("lang")).toBeNull();
  expect(plain(await h1.innerText())).toContain("國際業務判斷");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  await expect(toggle.locator(".is-current")).toHaveText("中");
  expect(plain(await h1.innerText())).toContain("國際業務判斷");
});

test("language toggle keeps other query params and the #hash", async ({ page }) => {
  await page.goto("/?lang=en&utm_source=test#about");
  const toggle = page.locator("header .portfolio-lang");
  await expect(toggle.locator(".is-current")).toHaveText("EN");

  await toggle.click();
  await expect(toggle.locator(".is-current")).toHaveText("中");
  const afterZh = new URL(page.url());
  expect(afterZh.searchParams.get("lang")).toBeNull();
  expect(afterZh.searchParams.get("utm_source")).toBe("test");
  expect(afterZh.hash).toBe("#about");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  await expect(toggle.locator(".is-current")).toHaveText("中");

  // from a clean Chinese URL with a hash, switching to EN keeps the hash too
  await page.goto("/#about");
  await toggle.click();
  await expect(toggle.locator(".is-current")).toHaveText("EN");
  const afterEn = new URL(page.url());
  expect(afterEn.searchParams.get("lang")).toBe("en");
  expect(afterEn.hash).toBe("#about");
});

test("language toggle does not add a history step (replaceState)", async ({ page }) => {
  await page.goto("/");
  const before = await page.evaluate(() => history.length);
  await page.locator("header .portfolio-lang").click();
  await expect(page.locator("header .portfolio-lang .is-current")).toHaveText("EN");
  expect(await page.evaluate(() => history.length)).toBe(before);
  expect(await page.evaluate(() => location.search)).toBe("?lang=en");
});
