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

test("under-hood halo and tile wash keep a feathered map and sit clear of the mosaic", async ({ page }) => {
  await loadRoom(page, 1440);
  const glow = await page.evaluate(() => {
    const scene = window.__room03.plaqueMesh.parent;
    const wash = scene.getObjectByName("wok-kitchen-hood-tile-wash");
    const halo = scene.getObjectByName("wok-kitchen-hood-halo");
    const splash = [];
    scene.traverse((object) => { if (object.name === "merged-backsplash") splash.push(object); });
    const wokTiles = splash.find((mesh) => mesh.material?.name === "main-hob-azulejo");
    wokTiles.updateWorldMatrix(true, false);
    const position = wokTiles.geometry.attributes.position;
    const e = wokTiles.matrixWorld.elements;
    let tileFrontX = Infinity;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index), y = position.getY(index), z = position.getZ(index);
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
      if (wx > 2.5) tileFrontX = Math.min(tileFrontX, wx);
    }
    const edgeAlpha = (map) => {
      const canvas = map.image, ctx = canvas.getContext("2d");
      const sample = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
      return Math.max(sample(0, 0), sample(canvas.width - 1, 0), sample(0, canvas.height - 1), sample(canvas.width - 1, canvas.height - 1), sample(0, Math.floor(canvas.height / 2)), sample(canvas.width - 1, Math.floor(canvas.height / 2)));
    };
    return {
      washHasMap: Boolean(wash.material.map),
      haloHasMap: Boolean(halo.material.map),
      washDepthWrite: wash.material.depthWrite,
      haloDepthWrite: halo.material.depthWrite,
      washX: wash.position.x,
      tileFrontX,
      washClearanceMm: Math.round((tileFrontX - wash.position.x) * 1000),
      washEdgeAlpha: edgeAlpha(wash.material.map),
      haloEdgeAlpha: edgeAlpha(halo.material.map),
      lightCount: window.__room03.info().lightMetrics.lightCount,
    };
  });
  expect(glow.washHasMap, "tile wash uses a canvas alpha map").toBe(true);
  expect(glow.haloHasMap, "hood halo uses a canvas alpha map").toBe(true);
  expect(glow.washDepthWrite).toBe(false);
  expect(glow.haloDepthWrite).toBe(false);
  expect(glow.washClearanceMm, "wash sits in front of the mosaic, not through the tiles").toBeGreaterThanOrEqual(10);
  expect(glow.washEdgeAlpha, "wash alpha is gone before the texture border").toBe(0);
  expect(glow.haloEdgeAlpha, "halo alpha is gone before the texture border").toBe(0);
  expect(glow.lightCount).toBe(9);
});
