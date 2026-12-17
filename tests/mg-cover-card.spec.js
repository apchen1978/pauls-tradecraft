import { test, expect } from "@playwright/test";

// Paul 2026-12-17: the MG work card shows the designed "Cozy Desk Pet" cover on a wide card
// (the same art as the share card / OG image), and keeps the compact editorial strip on a phone.

async function openMgCard(page, width, height) {
  await page.setViewportSize({ width, height });
  const requests = [];
  page.on("request", (r) => { if (/cover-mg-desktop-pet/.test(r.url())) requests.push(r.url().split("/").pop()); });
  await page.goto("/?lang=zh", { waitUntil: "load" });
  // the MG card lives in the folded works catalogue: open its <details> so the lazy cover can load
  await page.evaluate(() => {
    const c = document.querySelector(".editorial-cover--pet");
    if (c) {
      let d = c.closest("details");
      while (d) { d.open = true; d = d.parentElement?.closest("details"); }
    }
  });
  const cover = page.locator("#mg-desktop-pet .editorial-cover--pet");
  await expect(cover).toHaveCount(1);
  await cover.scrollIntoViewIfNeeded();
  return { cover, requests };
}

test("the MG card shows the designed cover on a wide card", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const { cover, requests } = await openMgCard(page, 1440, 900);
  const art = cover.locator(".editorial-cover__pet-art img");
  await expect(art).toBeVisible();
  await expect.poll(async () => art.evaluate((i) => (i.complete ? i.naturalWidth : 0)), { timeout: 12000 }).toBe(1440);
  await expect.poll(async () => art.evaluate((i) => i.currentSrc.split("/").pop()), { timeout: 4000 }).toBe("cover-mg-desktop-pet.webp");
  await expect(cover.locator(".editorial-cover__pet-compact")).toBeHidden();
  expect(await art.getAttribute("width")).toBe("1440");
  expect(await art.getAttribute("height")).toBe("810");
  expect(requests).toContain("cover-mg-desktop-pet.webp");
  const box = await cover.boundingBox();
  expect(box.width).toBeGreaterThan(700);
  expect(box.height / box.width).toBeCloseTo(810 / 1440, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the MG card keeps the compact editorial strip on a phone and does not fetch the big cover", async ({ page }) => {
  const { cover, requests } = await openMgCard(page, 390, 844);
  await expect(cover.locator(".editorial-cover__pet-compact")).toBeVisible();
  await expect(cover.locator(".editorial-cover__pet-art")).toBeHidden();
  await expect(cover.locator(".editorial-cover__pet-name")).toHaveText("Desktop Pet");
  expect(requests, "the phone card keeps its compact strip and skips the 1440 cover").toEqual([]);
  const box = await cover.boundingBox();
  expect(box.width).toBeLessThan(380);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
