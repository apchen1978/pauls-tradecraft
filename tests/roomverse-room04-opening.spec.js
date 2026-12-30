import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/cafe/";
const state = (page) => page.evaluate(() => ({ view: window.__room04.view(), at: window.__room04.camera.position.toArray().map((v) => +v.toFixed(2)).join() }));
async function enter(page, query) {
  await page.goto(`${PAGE}?${query}`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
}

test("a picture that cannot load does not hold back the rest of the gallery", async ({ page }) => {
  test.setTimeout(180000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.route(/room04-print-p7-bicycle/, (route) => route.abort());
  await enter(page, "lang=zh&hint=0");
  await page.waitForFunction(() => window.__room04.firstLookReady(), null, { timeout: 60000 });
  expect(errors).toEqual([]);
});

test("a slow street picture is never replaced by the golden afternoon", async ({ page }) => {
  test.setTimeout(180000);
  let release; const held = new Promise((resolve) => { release = resolve; });
  await page.route(/(window-xintiandi|street-corner)-rain/, async (route) => { await held; await route.continue(); });
  await enter(page, "lang=zh&hint=0");
  await page.evaluate(() => window.__room04.setMood("rain"));
  expect(await page.evaluate(() => window.__room04.streetMaterials())).toMatchObject({ left: "street-out-of-focus-rain", front: "street-out-of-focus-rain" });
  release();
  await page.waitForFunction(() => { const s = window.__room04.streetMaterials(); return s.left === "room04-window-xintiandi-rain-v1.webp" && s.front === "room04-street-corner-rain-v1.webp"; });
});

test("the first visit looks from the cat's corner to the bar once, and a touch stops it", async ({ page }) => {
  test.setTimeout(240000);
  await enter(page, "lang=zh");
  expect((await state(page)).view).toBe("middle");
  await page.waitForFunction(() => window.__room04.camera.position.z > 1.749, null, { timeout: 30000 });
  await expect(page.locator('[data-view="entry"]')).toHaveAttribute("aria-pressed", "true");

  await enter(page, "lang=zh"); // the second visit stays in the corner
  await page.waitForTimeout(2500);
  expect((await state(page)).view).toBe("middle");

  await page.evaluate(() => localStorage.clear());
  await enter(page, "lang=zh");
  await page.waitForFunction(() => window.__room04.view() === "entry");
  await page.keyboard.press("Shift");
  const stopped = (await state(page)).at;
  await page.waitForTimeout(1500);
  expect((await state(page)).at).toBe(stopped);
  expect(stopped).not.toBe("0.5,1.55,1.75");
});

test("reduced motion keeps the opening still", async ({ page }) => {
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page, "lang=zh");
  await page.waitForTimeout(2500);
  expect((await state(page)).view).toBe("middle");
});
