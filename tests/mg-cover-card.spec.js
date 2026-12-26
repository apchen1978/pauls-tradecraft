import { test, expect } from "@playwright/test";

// The same portrait serves both sizes. Social previews keep the original illustrated cover.
async function openMgCard(page, width, height) {
  await page.setViewportSize({ width, height });
  const requests = [];
  page.on("request", (r) => { if (/cover-mg-desktop-pet|mg-harbour/.test(r.url())) requests.push(r.url().split("/").pop()); });
  await page.goto("/?lang=zh&view=business", { waitUntil: "load" });
  const fold = page.locator("#works-catalog > details:has(#mg-desktop-pet)");
  await fold.locator(":scope > summary").click();
  const cover = fold.locator("#mg-desktop-pet .editorial-cover--pet");
  await expect(cover).toHaveCount(1);
  await cover.scrollIntoViewIfNeeded();
  return { cover, requests };
}

test("the MG card shows the designed cover on a wide card", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const { cover, requests } = await openMgCard(page, 1440, 900);
  const art = cover.locator("img");
  await expect(art).toBeVisible();
  // A responsive image reports a density-adjusted width. Decode the selected file at 1x.
  await expect.poll(() => art.evaluate(async (i) => {
    if (!i.complete || !i.currentSrc) return [];
    const source = new Image();
    source.src = i.currentSrc;
    await source.decode();
    return [source.naturalWidth, source.naturalHeight];
  }), { timeout: 12000 }).toEqual([800, 800]);
  await expect.poll(async () => art.evaluate((i) => i.currentSrc.split("/").pop()), { timeout: 4000 }).toBe("mg-harbour-800.webp");
  await expect(cover.locator(".editorial-cover__pet-moods")).toBeVisible();
  expect(await art.getAttribute("width")).toBe("800");
  expect(await art.getAttribute("height")).toBe("800");
  expect(requests).toContain("mg-harbour-800.webp");
  const box = await cover.boundingBox();
  expect(box.width).toBeGreaterThan(700);
  expect(box.height / box.width).toBeCloseTo(810 / 1440, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the MG card keeps the compact editorial strip on a phone and does not fetch the big cover", async ({ page }) => {
  const { cover, requests } = await openMgCard(page, 390, 844);
  await expect(cover.locator("img")).toBeVisible();
  await expect(cover.locator(".editorial-cover__pet-moods")).toBeHidden();
  await expect(cover.locator(".editorial-cover__pet-name")).toHaveText("Cozy Desk Pet");
  await expect.poll(() => cover.locator("img").evaluate(i => i.currentSrc.split("/").pop())).toBe("mg-harbour-320.webp");
  await cover.locator("img").evaluate(image => image.decode());
  expect(requests).toContain("mg-harbour-320.webp");
  expect(requests).not.toContain("mg-harbour-800.webp");
  expect(requests).not.toContain("cover-mg-desktop-pet.webp");
  const box = await cover.boundingBox();
  expect(box.width).toBeLessThan(380);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
