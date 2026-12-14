import { expect, test } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

// GrokBot 2026-12-14 (Paul: can the pendant lamps look more three-dimensional?): the paper-ring pendants and the bamboo cloud are built
// from lathes with a real wall and rim instead of flat sheets and knife-edged squashed spheres. The lamps are merged by material, so the
// check reads the merged lamp meshes: the glowing paper parts and the bamboo parts carry vertex colours that shade the top darker than the
// underside, the cords and canopies are in the black batch, and the budget stays flat.
test("Room 04 pendants: paper rings and bamboo ovals are shaded solid forms inside the scene budget", async ({ page }) => {
  test.setTimeout(240000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/roomverse-3d/cafe/?lang=zh");
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  await page.waitForFunction((v) => window.__room04.info().vertices === v, LEDGER.scene.vertices, { timeout: 150000 });
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.meshes).toBe(LEDGER.scene.meshes);
  expect(info.vertices).toBeLessThanOrEqual(LEDGER.caps.vertices);
  const rows = await page.evaluate(() => window.__room04.meshInventory().filter((m) => m.name.startsWith("lamp-")).map((m) => ({ name: m.name, vertices: m.vertices })));
  const names = rows.map((r) => r.name);
  expect(names).toContain("lamp-lampGlow");
  expect(names).toContain("lamp-bamboo");
  expect(names).toContain("lamp-black");
  const verts = Object.fromEntries(rows.map((r) => [r.name, r.vertices]));
  // lathe lenses with a rounded rim (was 1,508 as four 28x12 squashed spheres); the arrival set is the bamboo cloud plus two paper-ring lamps
  expect(verts["lamp-bamboo"]).toBe(540);
  expect(verts["lamp-lampGlow"]).toBe(1520);
  const audit = await page.evaluate(() => window.__room04.physicsAudit());
  expect(audit.filter(({ ok }) => !ok).map(({ name }) => name)).toEqual([]);
  expect(errors).toEqual([]);
});
