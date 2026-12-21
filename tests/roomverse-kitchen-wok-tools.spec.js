import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { LEDGER, CAPS } from "./helpers/room03-ledger.js";

const PAGE = "/prototype/roomverse-3d/kitchen/";

function boxGap(a, b) {
  const axisGap = (amin, amax, bmin, bmax) => Math.max(0, Math.max(amin - bmax, bmin - amax));
  const dx = axisGap(a.min[0], a.max[0], b.min[0], b.max[0]);
  const dy = axisGap(a.min[1], a.max[1], b.min[1], b.max[1]);
  const dz = axisGap(a.min[2], a.max[2], b.min[2], b.max[2]);
  return Math.hypot(dx, dy, dz);
}

test("wok station has one reduced wall board, five American-style tools, grinders and four spice jars and oil beside the paper pack", async ({ page }) => {
  test.setTimeout(process.env.ROOMVERSE_QA_DIR ? 120000 : 60000);
  const pageErrors = [];
  page.on("pageerror", (error) => { pageErrors.push(error.stack || error.message); console.log("ROOM03 PAGEERROR", error.stack || error.message); });
  page.on("console", (message) => { if (message.type() === "error") console.log("ROOM03 CONSOLE", message.text()); });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(PAGE + "?lang=zh");
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().furniture.table === "glb", null, { timeout: 45000 });
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().drawCallsLastFrame > 0, null, { timeout: 45000 });
  console.log("ROOM03 RUNTIME ERRORS", JSON.stringify(pageErrors));
  expect(pageErrors).toEqual([]);
  const info = await page.evaluate(() => window.__room03.info());
  const tools = info.wokTools;
  const board = info.propBounds["cutting-board"];
  const oil = info.propBounds["wok-olive-oil"];
  const pack = info.paperNapkinPack.bounds;

  expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices);
  expect(tools.utensils.map(({ name }) => name)).toEqual(["wood-spoon", "slotted-turner", "balloon-whisk", "stainless-ladle", "locking-tongs"]);
  const oilBottleHeightMm = info.wokOliveOil.bounds.size[1] * 1000;
  expect(Math.max(...tools.utensils.map(({ heightMm }) => heightMm)), "longest hanging utensil is visibly larger than the 244 mm olive-oil bottle").toBeGreaterThanOrEqual(oilBottleHeightMm * 1.2);
  expect(Math.max(...tools.utensils.map(({ bounds }) => bounds.min[1])), "longer tools still clear the counter").toBeGreaterThanOrEqual(1.005);
  expect(tools.spiceJars, "salt and pepper grinders plus four spice jars").toHaveLength(6);
  expect(tools.vertices, "rail, four utensils and four small shelf jars remain one merged draw-call mesh").toBeGreaterThan(1500);

  // Original board was 340x420 mm on the main island; then 75% (255x315 mm) leaning on the wok backsplash.
  // Paul 2026-11-22: the new zellige bricks stand 1.5-5 mm proud of that wall and cut into the leaning board, so it moved
  // to the sink run. Old -> new: min.x > 2.7 m (wok station) -> the board sits on the sink counter, past the hob and behind
  // the sink line (checked just below).
  expect(info.cuttingBoardFit.nominalSizeMm).toEqual([255, 315, 20]);
  // Lying flat, the board's axes move: the 255 mm width stays on x, the 315 mm length runs along z, the 19.5 mm edge is
  // the height. Old -> new: size[2] 250..260 -> 305..315 (the length now lies along z), size[1] 305..315 -> 15..25 mm.
  expect(board.size[0] * 1000).toBeGreaterThanOrEqual(250);
  expect(board.size[0] * 1000).toBeLessThanOrEqual(260);
  expect(board.size[2] * 1000).toBeGreaterThanOrEqual(305);
  expect(board.size[2] * 1000).toBeLessThanOrEqual(316); // 315 mm plus the float rounding of a rotated bounding box
  expect(board.size[1] * 1000).toBeGreaterThanOrEqual(15);
  expect(board.size[1] * 1000).toBeLessThanOrEqual(35); // 19.5 mm edge plus the 0.05 rad skew's lift on a 255 mm width
  expect(info.cuttingBoardFit.gapMm, "board foot sits on the stone counter within 1 mm").toBeGreaterThanOrEqual(-1);
  expect(info.cuttingBoardFit.gapMm).toBeLessThanOrEqual(1);
  // Paul 2026-11-22: the board left this station. The new zellige bricks on the wok wall stand 1.5-5 mm proud and cut into
  // the leaning board, so it now dries flat on the sink run, past the hob.
  // Old -> new: wall clearance 0..5 mm plus burner clearance >= 25 mm at the wok wall -> the board is off the wok station
  // altogether, so those two station-specific checks are replaced by where the board now is.
  expect(board.max[2], "the board is on the sink run, not the wok wall").toBeLessThan(-1.80); // its front edge stays behind the counter edge at -1.75
  expect(board.max[0], "the board sits past the hob").toBeGreaterThan(1.9);

  // Oil bottle is a small, unbranded dark-glass retail-style bottle, near the permanent napkin pack and right beside the hob.
  expect(info.wokOliveOil.material).toEqual({ roughness: 0.24, clearcoat: 0.55, transparent: false });
  expect(info.wokOliveOil.gapMm).toBeGreaterThanOrEqual(-2);
  expect(info.wokOliveOil.gapMm).toBeLessThanOrEqual(0);
  expect(info.wokOliveOil.bounds.size[1] * 1000).toBeGreaterThanOrEqual(235);
  expect(info.wokOliveOil.bounds.size[1] * 1000).toBeLessThanOrEqual(245);
  expect(boxGap(oil, pack) * 1000, "oil bottle sits beside the napkin pack").toBeLessThanOrEqual(80);
  expect(pack.min[2]).toBeLessThan(oil.max[2]);
  expect(oil.max[2], "the bottle stands right beside the hob (its front edge is at z 1.4435), clear of it (Paul 2026-12-22)").toBeLessThan(1.4435);
  expect(info.paperNapkinPack.visible).toBe(true);
  expect(info.paperNapkinPack.mounted).toBe(true);

  // Wok counter top is 0.955 m; shelf jars sit on their 1.4325 m support and remain below the hood.
  expect(Math.min(...tools.utensils.map(({ bounds }) => bounds.min[1])), "tool heads hang clear of the counter").toBeGreaterThanOrEqual(1.005);
  for (const jar of tools.spiceJars) {
    expect(jar.bounds.min[1]).toBeGreaterThanOrEqual(1.431);
    expect(jar.bounds.min[1]).toBeLessThanOrEqual(1.434);
    expect(jar.bounds.max[1]).toBeLessThanOrEqual(1.56);
  }
  expect(tools.bounds.max[1], "spice jar lids stay under the hood bottom").toBeLessThanOrEqual(1.60);
  expect(tools.bounds.max[0], "nothing is buried beyond the wall face").toBeLessThanOrEqual(2.9405);
  expect(tools.bounds.min[0], "tools and shelf things stay near the wall").toBeGreaterThanOrEqual(2.78);
  expect(tools.bounds.min[2]).toBeGreaterThanOrEqual(1.5);
  expect(tools.bounds.max[2]).toBeLessThanOrEqual(2.45);
  console.log("Room 03 wok-station fit:", JSON.stringify({ board: info.cuttingBoardFit, boardBounds: board, oil: info.wokOliveOil, oilToNapkinsMm: boxGap(oil, pack) * 1000, utensils: tools.utensils, spiceJars: tools.spiceJars, vertices: info.vertices, meshes: info.meshes, drawCalls: info.drawCallsLastFrame }));
  if (process.env.ROOMVERSE_QA_DIR) {
    fs.mkdirSync(process.env.ROOMVERSE_QA_DIR, { recursive: true });
    await page.evaluate(() => {
      const { camera, controls, render } = window.__room03;
      controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI - 0.2;
      controls.minDistance = 1.7; controls.maxDistance = 8;
      controls.target.set(2.48, 1.22, 1.72);
      camera.position.set(0.45, 1.62, 1.72);
      camera.fov = 62; camera.updateProjectionMatrix();
      controls.update(); render();
    });
    await page.waitForTimeout(400);
    await page.locator(".room").screenshot({ path: path.join(process.env.ROOMVERSE_QA_DIR, "wok-station-1440-close.png"), animations: "disabled", timeout: 45000 });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
      const { camera, controls, render } = window.__room03;
      controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI - 0.2;
      controls.minDistance = 1.55; controls.maxDistance = 8;
      controls.target.set(2.62, 1.22, 1.72);
      camera.position.set(1.0, 1.62, 1.72);
      camera.fov = 66; camera.updateProjectionMatrix();
      controls.update(); render();
    });
    await page.waitForTimeout(400);
    await page.locator(".room").screenshot({ path: path.join(process.env.ROOMVERSE_QA_DIR, "wok-station-390-close.png"), animations: "disabled", timeout: 45000 });
  }
});
