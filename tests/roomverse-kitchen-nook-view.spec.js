import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { LEDGER, CAPS } from "./helpers/room03-ledger.js";

const PAGE = "/prototype/roomverse-3d/kitchen/";
const QA = process.env.ROOMVERSE_QA_DIR || null;
if (QA) mkdirSync(QA, { recursive: true });

async function loadRoom(page, width, lang = "zh") {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
  await page.goto(`${PAGE}?lang=${lang}`);
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().plaque.status === "loaded");
  await page.waitForFunction(() => window.__room03.info().furniture.table === "glb" && window.__room03.info().yardLoaded);
  await page.waitForFunction(() => window.__room03.info().drawCallsLastFrame > 0);
}

async function settleNook(page) {
  // Paul 2026-11-01: the nook view now walks in over 0.9 s instead of jumping; wait for the tween before measuring.
  await page.waitForFunction(() => !window.__room03.nookAnimating(), null, { timeout: 10000 });
  await page.waitForTimeout(80);
}

// The nook camera must stay in the main room: in front of the front-wall face (z 2.34), inside the nook opening's x span (side walls at
// x +/-0.94), below the lintel (y 2.1) and above the floor.
function expectClearOfWalls(cam, label) {
  expect(cam[2], `${label}: camera in front of the front wall (z < 2.34)`).toBeLessThan(2.335);
  expect(cam[2], `${label}: camera stays in the room`).toBeGreaterThan(0.3);
  // Near the opening (z > 2.2) the camera must be inside its x span; further back the main room is about 6 m wide.
  expect(Math.abs(cam[0]), `${label}: camera clear of the nook side walls / piers`).toBeLessThan(cam[2] > 2.2 ? 0.9 : 2.8);
  if (cam[2] > 2.2) expect(cam[1], `${label}: below the lintel`).toBeLessThan(2.05);
  expect(cam[1], `${label}: below the ceiling`).toBeLessThan(2.65);
  expect(cam[1], `${label}: above the floor`).toBeGreaterThan(0.6);
}

// Paul 2026-10-31: visitors want to look closer at the small entry nook; one extra preset view, no new geometry.
for (const width of [1280, 390]) {
  test(`the nook button moves the orbit close to the entry nook and frames its details at ${width}px`, async ({ page }) => {
    await loadRoom(page, width);
    const before = await page.evaluate(() => { const i = window.__room03.info(); return { vertices: i.vertices, meshes: i.meshes }; });
    const button = page.locator("#nookView");
    await expect(button).toBeVisible();
    await expect(button).toHaveText("走近小角落");
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await button.click();
    await settleNook(page);
    const view = await page.evaluate(() => {
      const r = window.__room03; const i = r.info();
      const e = i.entryWallDetails;
      const pts = {
        boardLeft: [e.corkboard.minX + 0.02, e.corkboard.center[1], 3.73], boardRight: [e.corkboard.maxX - 0.02, e.corkboard.center[1], 3.73],
        toteNatural: [(e.tote.minX + e.tote.maxX) / 2, (e.tote.bottomY + e.tote.topY) / 2, 3.72], toteRed: [(e.redTote.minX + e.redTote.maxX) / 2, (e.redTote.bottomY + e.redTote.topY) / 2, 3.72],
        keyShelf: e.shelf.center, tvRight: i.moodSlots.screen.frame.min, tvLeft: i.moodSlots.screen.frame.max, globe: i.lamps.glow.table.globe, printTopRight: [1.665, 2.385, 3.72],
      };
      const ndc = Object.fromEntries(Object.entries(pts).map(([k, p]) => { const v = r.camera.position.clone().set(...p).project(r.camera); return [k, [v.x, v.y, v.z]]; }));
      return { info: r.nookViewInfo(), cam: r.camera.position.toArray(), target: r.controls.target.toArray(), ndc, vertices: i.vertices, meshes: i.meshes, center: r.centerViewInfo(), tvSideGap: r.nookTvSideGap(), rotateSpeed: r.controls.rotateSpeed, zoomSpeed: r.controls.zoomSpeed };
    });
    expect(view.info).not.toBeNull();
    expect(view.center).toBeNull();
    // Paul 2026-11-01: a slower orbit in the closer view reads like standing in the room instead of spinning a turntable.
    expect(view.rotateSpeed, "nook orbit is slowed to 0.4x").toBeCloseTo(0.4, 5);
    expect(view.zoomSpeed, "nook dolly is slowed to 0.65x").toBeCloseTo(0.65, 5);
    for (let k = 0; k < 3; k++) expect(Math.abs(view.cam[k] - view.info.position[k]), `camera axis ${k}`).toBeLessThan(0.02);
    for (let k = 0; k < 3; k++) expect(Math.abs(view.target[k] - view.info.target[k]), `target axis ${k}`).toBeLessThan(0.001);
    const wallDistance = 3.74 - view.cam[2];
    expect(wallDistance, "2.4-2.8 m from the entry wall").toBeGreaterThanOrEqual(2.4);
    expect(wallDistance).toBeLessThanOrEqual(2.8);
    expect(view.tvSideGap, "the entire bezel clears the return wall").toBeGreaterThan(0.3);
    expect(view.cam[1], "natural eye height").toBeGreaterThanOrEqual(1.3);
    expect(view.cam[1]).toBeLessThanOrEqual(1.6);
    expectClearOfWalls(view.cam, "preset");
    for (const [name, [x, y, z]] of Object.entries(view.ndc)) {
      expect(z, `${name} in front of the camera`).toBeLessThan(1);
      expect(Math.abs(x), `${name} framed horizontally`).toBeLessThanOrEqual(1);
      expect(Math.abs(y), `${name} framed vertically`).toBeLessThanOrEqual(1);
    }
    expect(view.vertices, "zero new geometry").toBe(before.vertices);
    expect(view.vertices).toBeLessThanOrEqual(CAPS.vertices);
    expect(view.meshes).toBe(before.meshes);
    if (QA) await page.locator(".room").screenshot({ path: `${QA}/nook-view-${width}-zh.png` });
    // Orbit and zoom still work from here, but the limits never let the camera into the walls.
    const extremes = await page.evaluate(() => {
      const r = window.__room03, out = [];
      const t = r.controls.target.clone();
      for (const theta of [Math.PI - 1.2, Math.PI - 0.6, Math.PI, -Math.PI + 0.6, -Math.PI + 1.2]) for (const radius of [0.6, 2.5, 3, 5]) for (const phi of [1.0, 1.4, 1.9]) {
        const p = t.clone().add({ x: radius * Math.sin(phi) * Math.sin(theta), y: radius * Math.cos(phi), z: radius * Math.sin(phi) * Math.cos(theta) });
        r.camera.position.copy(p); r.controls.update(); out.push(r.camera.position.toArray());
      }
      return out;
    });
    extremes.forEach((cam, i) => expectClearOfWalls(cam, `orbit extreme ${i}`));
    // At the nearest, farthest and both azimuth limits the board, both totes, the key shelf and the top of the print stay in frame.
    const framed = await page.evaluate(() => {
      const r = window.__room03, e = r.info().entryWallDetails, out = [];
      const t = r.controls.target.clone();
      const pts = { board: [e.corkboard.center[0], e.corkboard.center[1], 3.73], toteNatural: [(e.tote.minX + e.tote.maxX) / 2, e.tote.bottomY, 3.72], toteRed: [(e.redTote.minX + e.redTote.maxX) / 2, e.redTote.bottomY, 3.72], keyShelf: e.shelf.center, printTop: [e.corkboard.center[0], 2.3, 3.72] };
      for (const dTheta of [-0.12, 0, 0.12]) for (const radius of [2.5, 3.2]) {
        const theta = Math.PI + dTheta;
        r.camera.position.set(t.x + radius * Math.sin(theta) * Math.cos(0.1), t.y + radius * Math.sin(0.1) + 0.05, t.z + radius * Math.cos(theta) * Math.cos(0.1));
        r.controls.update(); r.camera.updateMatrixWorld();
        for (const [k, p] of Object.entries(pts)) { const v = r.camera.position.clone().set(...p).project(r.camera); out.push({ k, dTheta, radius, x: v.x, y: v.y, z: v.z }); }
      }
      return out;
    });
    for (const f of framed) { expect(Math.abs(f.x), `${f.k} horizontally framed (${f.dTheta}, ${f.radius})`).toBeLessThanOrEqual(1); expect(Math.abs(f.y), `${f.k} vertically framed (${f.dTheta}, ${f.radius})`).toBeLessThanOrEqual(1); }
  });
}

test("the nook view is labelled in English, leaves cleanly to the other views, and keeps the 390 px button row tidy", async ({ page }) => {
  await loadRoom(page, 390);
  const initial = await page.evaluate(() => ({ cam: window.__room03.camera.position.toArray(), target: window.__room03.controls.target.toArray(), min: window.__room03.controls.minDistance, az: [window.__room03.controls.minAzimuthAngle, window.__room03.controls.maxAzimuthAngle] }));
  const nook = page.locator("#nookView"), plaque = page.locator("#plaqueView"), center = page.locator("#centerView");
  // Standing view -> nook leaves the standing view.
  await center.click();
  await expect(center).toHaveAttribute("aria-pressed", "true");
  await nook.click();
  await settleNook(page);
  await expect(center).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => window.__room03.centerViewInfo())).toBeNull();
  expect(await page.evaluate(() => window.__room03.nookViewInfo())).not.toBeNull();
  // Nook -> entry wall restores the room orbit (target, limits), then turns to 180 degrees as before.
  await plaque.click();
  await settleNook(page);
  const after = await page.evaluate(() => ({ nook: window.__room03.nookViewInfo(), target: window.__room03.controls.target.toArray(), min: window.__room03.controls.minDistance, az: [window.__room03.controls.minAzimuthAngle, window.__room03.controls.maxAzimuthAngle], azimuth: window.__room03.controls.getAzimuthalAngle(), rotateSpeed: window.__room03.controls.rotateSpeed, zoomSpeed: window.__room03.controls.zoomSpeed }));
  expect(after.nook).toBeNull();
  expect(after.target).toEqual(initial.target);
  expect(after.min).toBe(initial.min);
  expect(after.az).toEqual(initial.az);
  expect(after.rotateSpeed, "the room keeps its own orbit speed after leaving the nook").toBeCloseTo(1, 5);
  expect(after.zoomSpeed).toBeCloseTo(1, 5);
  expect(Math.abs(Math.abs(after.azimuth) - Math.PI)).toBeLessThan(0.05);
  // Nook -> standing view works too, and back to orbit restores the orbit from before the nook.
  await nook.click();
  await settleNook(page);
  await center.click();
  await settleNook(page);
  expect(await page.evaluate(() => window.__room03.nookViewInfo())).toBeNull();
  expect(await page.evaluate(() => window.__room03.centerViewInfo())).not.toBeNull();
  await center.click();
  expect(await page.evaluate(() => window.__room03.controls.target.toArray())).toEqual(initial.target);
  await page.locator("#lang").click();
  await expect(nook).toHaveText("Closer to the nook");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "no horizontal overflow at 390 px").toBeLessThanOrEqual(0);
  const boxes = await Promise.all([center, plaque, nook, page.locator("#immersiveEnter")].map((l) => l.boundingBox()));
  const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) expect(overlap(boxes[i], boxes[j]), `buttons ${i} and ${j} do not overlap`).toBe(false);
  if (QA) await page.locator(".room").screenshot({ path: `${QA}/nook-button-390-en.png` });
});

// Paul 2026-10-31: in the nook view the TV is always on, the downlights are on, and no part of the TV or the print is cut by the hall walls.
test("the nook view always shows a lit TV and lit downlights, and the whole TV stays inside the hall", async ({ page }) => {
  await loadRoom(page, 1280);
  const state = () => page.evaluate(() => {
    const i = window.__room03.info();
    return { screen: i.screenContent, mood: i.mood };
  });
  for (const mood of ["daylight", "golden", "night"]) {
    await page.evaluate((m) => window.__room03.setMood(m), mood);
    const before = await state();
    expect(before.screen.map, `${mood}: the TV is dark outside the nook view`).toBe(false);
    await page.locator("#nookView").click();
    await settleNook(page);
    const inside = await page.evaluate(() => {
      const r = window.__room03, i = r.info();
      return { screen: i.screenContent, sideGap: r.nookTvSideGap() };
    });
    expect(inside.screen.map, `${mood}: the TV shows a picture in the nook view`).toBe(true);
    expect(inside.screen.asset).toBe("screen-movie-city-night-v1");
    expect(inside.sideGap, "measured from the frame to the finished wall").toBeGreaterThan(0.3);
    await page.evaluate(() => window.__room03.setNookView(false));
    await settleNook(page);
    expect((await state()).screen.map, `${mood}: the TV goes dark again after leaving`).toBe(false);
  }
});

// Paul 2026-11-01: three things in the nook can be found by clicking them; the first visit gets a hint, and the stories follow the UI language.
test("the nook view tells its small stories on click, in the reader's language", async ({ page }) => {
  await loadRoom(page, 1280);
  await page.locator("#enter").click();
  await page.locator("#nookView").click();
  await settleNook(page);
  const info = await page.evaluate(() => window.__room03.nookHotspotInfo());
  expect(info.keys).toEqual(["totes", "note", "corkboard", "keyShelf", "puppy", "cableCar"]);
  expect(info.hintShown, "the first visit shows where to look").toBe(true);
  expect(info.caption, "the hint names the three things").toContain("點一下");
  expect(info.tvSideGap, "the bezel stays clear of the wall while the stories are reachable").toBeGreaterThan(0.3);
  const LINES = {
    totes: "帆布袋掛在門邊，明天要帶去市場。",
    note: "便條 3/3：「桌上有檸檬水，慢慢來。」", // Paul 2026-11-11: the kitchen holds note 3 of the three-room set
    corkboard: "軟木板上的蠟筆畫，是小姪女畫的。",
    keyShelf: "鑰匙層板：回家先把鑰匙放下。",
    puppy: "小狗在等誰回家，等到睡著了。",
    cableCar: "從餐櫃搬來的小纜車，現在住在這個角落。",
  };
  for (const key of info.keys) {
    const [x, y] = info.screen[key];
    await page.mouse.click(x, y);
    await expect.poll(() => page.evaluate(() => window.__room03.nookHotspotInfo().caption), { timeout: 3000 }).toBe(LINES[key]);
    expect(await page.evaluate(() => window.__room03.nookHotspotInfo().visible)).toBe(true);
  }
  const caption = await page.evaluate(() => window.__room03.nookHotspotInfo().caption);
  expect(caption.length, "one short line, not a paragraph").toBeLessThanOrEqual(34);
  // Leaving the nook hides the line and stops the picking.
  await page.locator("#plaqueView").click();
  await settleNook(page);
  expect(await page.evaluate(() => window.__room03.nookHotspotInfo().visible)).toBe(false);
  // English follows the language switch.
  await page.locator("#nookView").click();
  await settleNook(page);
  await page.locator("#lang").click();
  const english = await page.evaluate(() => window.__room03.nookHotspotInfo());
  await page.mouse.click(english.screen.totes[0], english.screen.totes[1]);
  await expect.poll(() => page.evaluate(() => window.__room03.nookHotspotInfo().caption), { timeout: 3000 }).toContain("market");
});

test("the TV fits above the console, the globe and books are seated and the verse hangs on the pink wall", async ({ page }) => {
  await loadRoom(page, 1440);
  const fit = await page.evaluate(async () => {
    const T = await import("/prototype/roomverse-3d/vendor/three.module.min.js");
    const r = window.__room03, scene = r.plaqueMesh.parent;
    scene.updateMatrixWorld(true);
    const bounds = name => new T.Box3().setFromObject(scene.getObjectByName(name), true);
    const lamp = bounds("console-table-lamp"), books = bounds("room03-nook-books");
    const screen = bounds("room03-tv-body"), wood = scene.getObjectByName("room03-wall-art-and-media-woodwork");
    const verse = bounds("room03-nook-psalm-46-10");
    const mug = bounds("room03-nook-red-mug");
    const shelf = scene.getObjectByName("room03-entry-wall-details");
    const cupGaps = [];
    for (const x of [mug.min.x, mug.max.x]) for (const z of [mug.min.z, mug.max.z]) {
      const hit = new T.Raycaster(new T.Vector3(x, mug.min.y + 0.005, z), new T.Vector3(0, -1, 0)).intersectObject(shelf)[0];
      cupGaps.push(mug.min.y - hit.point.y);
    }
    const wall = scene.getObjectByName("entry-hall");
    const wallHit = new T.Raycaster(verse.getCenter(new T.Vector3()), new T.Vector3(-1, 0, 0)).intersectObject(wall)[0];
    const picture = bounds("screen-content-surface").getSize(new T.Vector3());
    const support = (box) => {
      const origin = box.getCenter(new T.Vector3());
      origin.y = box.min.y + 0.01;
      const hit = new T.Raycaster(origin, new T.Vector3(0, -1, 0)).intersectObject(wood)[0];
      return { gap: box.min.y - hit.point.y, height: hit.point.y };
    };
    const legs = scene.getObjectByName("nook-walnut");
    const shoes = scene.getObjectByName("nook-brass");
    const keepsakes = scene.getObjectByName("nook-keepsakes");
    function surface(mesh, x, z, y, dy) {
      return new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(0, dy, 0)).intersectObject(mesh)[0].point.y;
    }
    const feet = [];
    for (const x of [-1.515, -.385]) for (const z of [3.411, 3.649]) {
      feet.push({
        gap: surface(shoes, x, z, -.01, 1) - surface(wall, x, z, .04, -1),
        embed: surface(legs, x, z, .22, -1) - surface(wood, x, z, .18, 1),
      });
    }
    const propGaps = [.36, .466].map(x => surface(keepsakes, x, 3.6755, .42, 1) - surface(shelf, x, 3.6755, .46, -1));
    return { feet, propGaps, cupGaps, wallGap: 3.74 - mug.max.z, lamp: support(lamp), books: support(books), stackHeight: books.max.y - books.min.y,
      edge: screen.min.x - lamp.getCenter(new T.Vector3()).x,
      width: picture.x, aspect: picture.x / picture.y,
      leftInset: r.info().moodSlots.console.bounds.max[0] - screen.max.x,
      mountGap: verse.min.x - wallHit.point.x,
      lightGap: verse.distanceToPoint(new T.Vector3(...r.info().lamps.glow.table.globe)) - lamp.getSize(new T.Vector3()).x / 2 };
  });
  for (const { gap, embed } of fit.feet) {
    expect(Math.abs(gap)).toBeLessThan(.0001);
    expect(embed).toBeCloseTo(.006, 4);
  }
  for (const gap of fit.propGaps) expect(Math.abs(gap)).toBeLessThan(.0001);
  for (const gap of fit.cupGaps) expect(Math.abs(gap)).toBeLessThan(0.001);
  expect(fit.wallGap).toBeGreaterThan(0.015);
  expect(fit.lamp.height).toBeCloseTo(0.575, 3);
  expect(fit.books.height).toBeCloseTo(0.24, 3);
  expect(fit.stackHeight).toBeCloseTo(0.135, 3);
  expect(Math.abs(fit.lamp.gap)).toBeLessThan(0.001);
  expect(Math.abs(fit.books.gap)).toBeLessThan(0.001);
  expect(fit.edge).toBeGreaterThan(0.05);
  expect(fit.width).toBeCloseTo(0.982, 3);
  expect(fit.aspect).toBeCloseTo(16 / 9, 4);
  expect(fit.leftInset).toBeGreaterThan(0.015);
  expect(fit.leftInset).toBeLessThan(0.04);
  expect(Math.abs(fit.mountGap)).toBeLessThan(0.001);
  expect(fit.lightGap).toBeGreaterThan(0.17);
});
