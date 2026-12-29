import { test, expect } from "@playwright/test";
import { LEDGER, CAPS } from "./helpers/room03-ledger.js";

const PAGE = "/prototype/roomverse-3d/kitchen/";

test("the credenza top carries two takeaway cups, and the small Bay Area keepsake now rests on the entry nook console", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${PAGE}?lang=zh`);
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().furniture.table === "glb" && window.__room03.info().wallArtLoaded && window.__room03.info().yardLoaded && window.__room03.robotInfo?.().ready && window.__room03.info().drawCallsLastFrame > 0, null, { timeout: 90000 });
  const info = await page.evaluate(() => window.__room03.info());
  const decor = info.credenzaDecor, credenza = info.credenza;
  expect(decor.vertices, "the decor exists and is one merged mesh").toBeGreaterThan(500);
  expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices);
  const top = credenza.heightMm / 1000;
  expect(decor.bounds.min[1] - top, "rests on the top, neither floating nor sunk").toBeGreaterThanOrEqual(-0.002);
  expect(decor.bounds.min[1] - top).toBeLessThanOrEqual(0.002);
  expect(decor.bounds.max[1] - top, "stays well below the painting").toBeLessThanOrEqual(0.6);
  expect(decor.bounds.max[0], "inside the credenza depth (front edge 2.49, wall 2.94)").toBeLessThanOrEqual(2.92);
  expect(decor.bounds.min[0]).toBeGreaterThanOrEqual(2.48);
  expect(decor.bounds.min[2], "clear of the door leaf end (z -0.80)").toBeGreaterThanOrEqual(-0.79);
  expect(decor.bounds.max[2], "short of the wok counter (z 1.023)").toBeLessThanOrEqual(1.0);
  // Measure the four separate footprints in the merged batch, in world coordinates.
  const bottles = await page.evaluate(() => {
    const mesh = window.__room03.plaqueMesh.parent.getObjectByName("room03-pantry-bottles");
    mesh.updateWorldMatrix(true, false);
    const positions = mesh.geometry.attributes.position;
    const boxes = Array.from({ length: 4 }, () => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }));
    const v = mesh.position.clone();
    for (let i = 0; i < positions.count; i++) {
      v.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      const box = boxes[Math.floor((v.z + 0.415) / 0.09)];
      v.toArray().forEach((n, axis) => {
        box.min[axis] = Math.min(box.min[axis], n);
        box.max[axis] = Math.max(box.max[axis], n);
      });
    }
    return boxes;
  });
  for (const [i, { min, max }] of bottles.entries()) {
    expect(min[1], "bottle rests on the 12 mm tray").toBeCloseTo(top + 0.012, 4);
    expect(max[1] - min[1]).toBeCloseTo([0.251, 0.244, 0.188, 0.300][i], 3);
    expect(min[0]).toBeGreaterThan(2.8025);
    expect(max[0]).toBeLessThan(2.9075);
    expect(min[2]).toBeGreaterThan(i ? bottles[i - 1].max[2] : -0.407);
    expect(max[2]).toBeLessThan(-0.063);
  }
  expect(decor.cups, "only the Shanghai Slowly cup stays (Paul 2026-11-21)").toHaveLength(1);
  for (const cup of decor.cups) {
    expect(cup.bounds.min[1] - top, `${cup.name} base embeds no more than 2 mm into the oak top`).toBeGreaterThanOrEqual(-0.002);
    expect(cup.bounds.min[1] - top).toBeLessThanOrEqual(0.002);
    expect(cup.bounds.max[1] - top, `${cup.name} is a plausible 125 mm takeaway cup`).toBeGreaterThan(0.115);
    expect(cup.bounds.max[1] - top).toBeLessThanOrEqual(0.13);
    expect(cup.bounds.min[0]).toBeGreaterThanOrEqual(2.49);
    expect(cup.bounds.max[0]).toBeLessThanOrEqual(2.92);
    expect(cup.bounds.min[2]).toBeGreaterThanOrEqual(-0.79);
    expect(cup.bounds.max[2]).toBeLessThanOrEqual(1.0);
  }
  expect(decor.keepsake.type).toBe("unbranded-sf-cable-car-keepsake");
  expect(decor.keepsake.vertices).toBeGreaterThan(250);
  // Paul, 2026-11-17: the cable car moved to the little entry nook (more to look at there, and the credenza end is cleared for the record player).
  const CONSOLE_TOP = 0.575;
  expect(decor.keepsake.bounds.min[1] - CONSOLE_TOP, "keepsake plinth rests on the nook console").toBeGreaterThanOrEqual(-0.002);
  expect(decor.keepsake.bounds.min[1] - CONSOLE_TOP).toBeLessThanOrEqual(0.002);
  expect(decor.keepsake.bounds.max[1] - CONSOLE_TOP).toBeLessThanOrEqual(0.18);
  expect(decor.keepsake.bounds.min[0], "inside the nook console, left edge").toBeGreaterThanOrEqual(-0.95);
  expect(decor.keepsake.bounds.max[0], "inside the nook console, right edge").toBeLessThanOrEqual(-0.65);
  expect(decor.keepsake.bounds.min[2]).toBeGreaterThanOrEqual(3.3);
  expect(decor.keepsake.bounds.max[2]).toBeLessThanOrEqual(3.75);
});
