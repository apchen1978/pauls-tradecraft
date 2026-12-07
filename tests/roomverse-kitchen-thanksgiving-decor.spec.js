import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";

const PAGE = "/prototype/roomverse-3d/kitchen/";
const QA = process.env.ROOMVERSE_QA_DIR || null;
if (QA) mkdirSync(QA, { recursive: true });
const MOODS = ["daylight", "golden", "movie", "night", "dinner", "sunday", "thanksgiving"];

async function loadRoom(page, width = 1440) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
  await page.goto(`${PAGE}?lang=zh`);
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().drawCallsLastFrame > 0);
  await page.waitForFunction(() => window.__room03.info().furniture.table === "glb");
}

test("the Thanksgiving table layer (bottle, two extra glasses, cranberries, candlesticks) shows only in Thanksgiving and sits on the table", async ({ page }) => {
  await loadRoom(page);
  for (const mood of MOODS) {
    await page.evaluate((name) => window.__room03.setMood(name), mood);
    const info = await page.evaluate(() => window.__room03.info());
    const shown = mood === "thanksgiving";
    expect(info.moodLook.moods[mood].thanksgivingDecor, `${mood} flag`).toBe(shown);
    expect(info.thanksgivingDecor.visible, `${mood} visible`).toBe(shown);
    expect(info.thanksgivingDecor.mounted, `${mood} mounted`).toBe(shown);
    expect(info.paperNapkinPack.visible, `${mood}: counter paper napkins remain visible`).toBe(true);
    expect(info.paperNapkinPack.mounted, `${mood}: counter paper napkins remain in the scene`).toBe(true);
  }
  await page.evaluate(() => window.__room03.setMood("thanksgiving"));
  const info = await page.evaluate(() => window.__room03.info());
  const decor = info.thanksgivingDecor;
  expect(decor.meshes, "one opaque mesh, glass, wine and a shared flame mesh").toBe(4);
  expect(decor.vertices, "geometry budget for the layer").toBeLessThanOrEqual(6000);
  const names = decor.items.map((item) => item.name).sort();
  expect(names).toEqual(["bread-plate", "candlestick-0", "candlestick-1", "candlestick-2", "candlestick-3", "cranberry-bowl", "wine-bottle", "wine-glass-0", "wine-glass-1", "wine-glass-2", "wine-glass-3"]);
  for (const item of decor.items) expect(item.gapMm, `${item.name} rests on the tabletop`).toBeLessThanOrEqual(1);
  for (const item of decor.items) expect(item.gapMm, `${item.name} is not sunk into the table`).toBeGreaterThanOrEqual(-1);
  expect(decor.items.find((item) => item.name === "wine-bottle").heightMm, "a standard 750 ml bottle is about 30 cm").toBeGreaterThanOrEqual(295);
  const glassSides = decor.items.filter((item) => item.name.startsWith("wine-glass")).map((item) => Math.sign(item.z - 0.5));
  expect(glassSides.filter((side) => side > 0).length, "the same number of extra glasses on both sides of the table").toBe(glassSides.filter((side) => side < 0).length);
  expect(decor.minNeighbourMm, "no two pieces touch").toBeGreaterThanOrEqual(15);
  const candles = await page.evaluate(() => {
    const group = window.__room03.plaqueMesh.parent.getObjectByName("mood-slot-thanksgiving-decor");
    const flame = group.getObjectByName("room03-thanksgiving-flame");
    const lights = group.children.filter((child) => child.name.startsWith("room03-thanksgiving-candle-light-"));
    return { flame: { visible: flame.visible, material: flame.material.type, vertices: flame.geometry.attributes.position.count }, lights: lights.map((light) => ({ intensity: light.intensity, range: light.distance, shadow: light.castShadow })) };
  });
  expect(candles.flame.visible).toBe(true);
  expect(candles.flame.material).toBe("MeshBasicMaterial");
  expect(candles.flame.vertices).toBeGreaterThan(0);
  expect(candles.lights).toHaveLength(4);
  for (const light of candles.lights) {
    expect(light.intensity).toBeGreaterThan(0);
    expect(light.range).toBeLessThanOrEqual(0.4);
    expect(light.shadow).toBe(false);
  }
  // The generic red-banded paper-napkin pack stays on the small wok counter in every mood (Paul 2026-11-03).
  const pack = info.paperNapkinPack.items.find((item) => item.name === "napkin-pack");
  const counter = info.wokSupport.counter;
  expect(pack.x - pack.radius, "napkin pack on the wok counter (x)").toBeGreaterThanOrEqual(counter.min[0]);
  expect(pack.x + pack.radius, "napkin pack on the wok counter (x)").toBeLessThanOrEqual(counter.max[0]);
  expect(pack.z - pack.radius, "napkin pack on the wok counter (z)").toBeGreaterThanOrEqual(counter.min[2]);
  expect(pack.z + pack.radius, "napkin pack clear of the stove and wok props").toBeLessThanOrEqual(info.sceneBounds.sideKitchen.min[2] - 0.02);
  // Clear of every place setting's plate (27 cm plates).
  for (const setting of info.tableware.settings) {
    for (const item of decor.items) {
      const distance = Math.hypot(item.x - setting.plateCenter[0], item.z - setting.plateCenter[2]) - item.radius - 0.135;
      expect(distance * 1000, `${item.name} clears the plate at ${setting.plateCenter[0]}, ${setting.plateCenter[2]}`).toBeGreaterThanOrEqual(30);
    }
  }
  if (QA) {
    await page.locator(".room").screenshot({ path: `${QA}/thanksgiving-candles-1440.png` });
    await loadRoom(page, 390);
    await page.evaluate(() => window.__room03.setMood("thanksgiving"));
    await page.locator(".room").screenshot({ path: `${QA}/thanksgiving-candles-390.png` });
  }
});
