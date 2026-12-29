import { expect, test } from "@playwright/test";

const room = "/prototype/roomverse-3d/";
const stills = /\/tex\/leave-light-(rain|home|window)-v1\.webp$/;

async function enter(page, lang, width) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(room + "?lang=" + lang + "&mood=tv&view=tv");
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room?.tvScreen().loaded && window.__room?.consoleDetails().ready, null, { timeout: 60000 });
}

test("Series Night plays one silent sequence on demand and restores the original TV", async ({ page }) => {
  const assets = [], errors = [];
  page.on("request", r => { if (stills.test(r.url())) assets.push(r.url().split("/").pop()); });
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enter(page, "zh", 1440);
  expect(assets).toEqual([]);
  const bar = page.locator("#tvShort"), play = page.locator("#tvShortPlay");
  await expect(page.locator("#tvShortLink")).toHaveAttribute("href", "https://www.youtube.com/watch?v=YAJyhePzBUk");
  const before = await page.evaluate(() => window.__room.geometryMetrics());
  expect(await page.evaluate(() => window.__room.musicState().playing)).toBeFalsy();
  expect(await page.evaluate(() => window.__room.consoleProbe().some(o => o.n === "tv-laptop"))).toBe(false);
  await play.focus();
  await page.keyboard.press("Enter");
  await expect(bar).toHaveAttribute("data-phase", "rain", { timeout: 15000 });
  await expect(bar).toHaveAttribute("data-phase", "home", { timeout: 15000 });
  await expect(bar).toHaveAttribute("data-phase", "end", { timeout: 15000 });
  expect(assets.sort()).toEqual(["leave-light-home-v1.webp", "leave-light-rain-v1.webp", "leave-light-window-v1.webp"]);
  expect(await page.evaluate(() => window.__room.musicState().playing)).toBeFalsy();
  expect(await page.evaluate(() => window.__room.geometryMetrics().meshes)).toBe(before.meshes);
  expect(await page.locator("#stage canvas").evaluate(c => c.getContext("webgl2").getError())).toBe(0);
  await play.click();
  await expect(bar).toHaveAttribute("data-phase", "idle");
  await play.click();
  await expect(bar).toHaveAttribute("data-phase", "rain");
  await page.evaluate(() => window.__room.set("mood", "golden"));
  await expect(bar).toBeHidden();
  await expect(bar).toHaveAttribute("data-phase", "idle");
  expect(errors).toEqual([]);
});

test("a phone with reduced motion loads only the last still and can retry a failed request", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requested = [];
  await page.route(stills, route => {
    requested.push(route.request().url().split("/").pop());
    return requested.length === 1 ? route.abort() : route.continue();
  });
  await enter(page, "en", 390);
  const play = page.getByRole("button", { name: /Leave the Light On/ });
  await play.click();
  await expect(play).toHaveText("Retry");
  await play.click();
  await expect(page.locator("#tvShort")).toHaveAttribute("data-phase", "end");
  expect(requested).toEqual(["leave-light-window-v1.webp", "leave-light-window-v1.webp"]);
  const bar = await page.locator("#tvShort").boundingBox(), full = await page.locator("#immersiveEnter").boundingBox();
  expect(bar.x + bar.width).toBeLessThan(full.x);
  await page.locator("#immersiveEnter").click();
  await expect(play).toBeVisible();
  await play.click();
  await expect(page.locator("#tvShort")).toHaveAttribute("data-phase", "idle");
});
