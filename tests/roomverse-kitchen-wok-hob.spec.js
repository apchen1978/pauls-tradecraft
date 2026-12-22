import { test, expect } from "@playwright/test";
import { LEDGER, CAPS } from "./helpers/room03-ledger.js";

const PAGE = "/prototype/roomverse-3d/kitchen/";

async function loadRoom(page, width = 1440) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
  await page.goto(`${PAGE}?lang=zh&mood=daylight`);
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().drawCallsLastFrame > 0);
  await page.waitForFunction(() => window.__room03.info().furniture.table === "glb" && window.__room03.robotInfo().ready, null, { timeout: 120000 });
}

test("the small stove is a slim induction hob with the wok seated on a dark ring", async ({ page }) => {
  await loadRoom(page, 1440);
  const info = await page.evaluate(() => window.__room03.info());
  const fit = info.wokHobFit;
  expect(fit, "wok hob fit report").toBeTruthy();
  expect(fit.hobThicknessMm, "glass hob stays a slim built-in, not a thick block").toBeGreaterThanOrEqual(5);
  expect(fit.hobThicknessMm).toBeLessThanOrEqual(8);
  expect(Math.abs(fit.counterToHobMm), "hob sits on the terracotta counter within 1 mm").toBeLessThanOrEqual(1);
  expect(Math.abs(fit.hobToRingMm), "induction ring sits on the glass within 1 mm").toBeLessThanOrEqual(1);
  expect(Math.abs(fit.ringToWokMm), "wok base sits on the ring within 1 mm").toBeLessThanOrEqual(1);
  expect(info.wokSteam.visible, "wok steam stays on as a quiet wisp").toBe(true);
  expect(info.wokSteam.wisps).toBe(3);
  expect(info.wokSteam.looping, "steam stays a still wisp so the room can keep rendering on demand").toBe(false);
  expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices);
  expect(info.meshes).toBeLessThanOrEqual(CAPS.meshes);
  expect(info.drawCallsLastFrame).toBeLessThanOrEqual(CAPS.desktopCalls);
  expect(info.lightMetrics.lightCount, "no extra true light").toBe(9);
});

test("under-hood task light and induction glow follow evening moods", async ({ page }) => {
  await loadRoom(page, 1440);
  const read = async (mood) => page.evaluate((name) => {
    window.__room03.setMood(name);
    const look = window.__room03.info().moodLook.moods[name];
    return { hoodTask: look.hoodTask, inductionHeat: look.inductionHeat, side: window.__room03.info().lightMetrics.side };
  }, mood);
  const daylight = await read("daylight");
  const dinner = await read("dinner");
  const night = await read("night");
  const thanksgiving = await read("thanksgiving");
  expect(daylight.hoodTask, "daylight keeps the hood lamp soft").toBeLessThan(0.2);
  expect(dinner.hoodTask).toBeGreaterThan(daylight.hoodTask + 0.5);
  expect(night.hoodTask).toBeGreaterThan(daylight.hoodTask + 0.5);
  expect(thanksgiving.hoodTask).toBeGreaterThan(daylight.hoodTask + 0.5);
  expect(dinner.inductionHeat).toBeGreaterThan(daylight.inductionHeat);
  expect(night.inductionHeat).toBeGreaterThan(daylight.inductionHeat);
  expect(dinner.side, "dinner stays inside the seven-light cap by leaving the side point light off").toBe(0);
  expect(thanksgiving.side).toBe(0);
});
