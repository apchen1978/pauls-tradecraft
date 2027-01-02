import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { LEDGER, CAPS } from "./helpers/room02-ledger.js";

const PAGE = "/prototype/roomverse-3d/bedroom/";
const QA = process.env.ROOMVERSE_QA === "1" ? "docs/qa/roomverse-bedroom-fixes3" : null;
const ARRIVAL_QA = process.env.ROOMVERSE_QA === "1" ? "docs/qa/room01-return-arrival" : null;
const SWITCH_QA = process.env.ROOMVERSE_QA_DIR || null;
if (SWITCH_QA) mkdirSync(SWITCH_QA, { recursive: true });
const IMMERSIVE_QA = process.env.ROOM02_IMMERSIVE_QA;
if (IMMERSIVE_QA) mkdirSync(IMMERSIVE_QA, { recursive: true });
const immersiveShot = async (page, name) => { if (IMMERSIVE_QA) await page.screenshot({ path: `${IMMERSIVE_QA}/${name}.png` }); };

async function enter(page, { lang = "zh", width = 1440 } = {}) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(`${PAGE}?lang=${lang}`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__bedroom);
}

async function chooseRoom01(page) {
  await page.locator(".travel-door-card").filter({ hasText: "Room 01" }).getByRole("button", { name: "推開那扇門" }).click();
}

test.describe("Room 02 mobile immersive", () => {
  test.use({ deviceScaleFactor: 2 });

  test("portrait fills the viewport, preserves controls, and restores the page", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
    await enter(page, { width: 390 });
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await immersiveShot(page, "portrait-before");
    const before = await page.evaluate(() => ({ height: document.querySelector(".room").getBoundingClientRect().height, canvas: [document.querySelector("#stage canvas").width, document.querySelector("#stage canvas").height] }));
    expect(before.canvas).toEqual([537, 735]);
    await page.locator("#immersiveEnter").click();
    await expect(page.locator(".room")).toHaveClass(/is-immersive/);
    await page.waitForFunction(() => document.querySelector("#stage canvas").height === Math.round(innerHeight * 1.5));
    const full = await page.evaluate(() => { const r = document.querySelector(".room").getBoundingClientRect(), s = document.querySelector("#stage").getBoundingClientRect(), c = document.querySelector("#stage canvas"); return { room: [r.width, r.height], stage: [s.width, s.height], canvas: [c.width, c.height], scroll: getComputedStyle(document.documentElement).overflow, bodyWidth: document.body.scrollWidth, viewportWidth: innerWidth }; });
    expect(full.room).toEqual([390, 844]); expect(full.stage).toEqual([390, 844]);
    expect(full.canvas).toEqual([585, 1266]); expect(full.scroll).toBe("hidden"); expect(full.bodyWidth).toBeLessThanOrEqual(full.viewportWidth);
    const randomButton = page.locator("#moodRow button").first();
    await expect(randomButton).toHaveAttribute("data-shuffle", "1");
    await expect(randomButton).toHaveText("隨機搭一間");
    expect((await randomButton.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await randomButton.evaluate((button) => getComputedStyle(button).backgroundColor)).toBe("rgb(240, 212, 141)");
    await immersiveShot(page, "portrait-full-day");
    await page.locator('#moodRow button[data-mood="series"]').click();
    await page.waitForFunction(() => window.__bedroom.info().mood === "series");
    await immersiveShot(page, "portrait-full-night");
    await page.locator('#viewRow button[data-look="tv"]').click();
    await page.waitForFunction(() => window.__bedroom.looks().name === "tv");
    const yaw = await page.evaluate(() => window.__bedroom.controls.look.yaw);
    const canvas = page.locator("#stage canvas"), box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 }); await page.mouse.up();
    expect(await page.evaluate(() => window.__bedroom.controls.look.yaw)).not.toBe(yaw);
    await page.keyboard.press("Escape");
    await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await page.waitForFunction((h) => document.querySelector("#stage canvas").height === h, before.canvas[1]);
    expect(await page.evaluate(() => ({ height: document.querySelector(".room").getBoundingClientRect().height, overflow: getComputedStyle(document.documentElement).overflow }))).toEqual({ height: before.height, overflow: "visible" });
    await immersiveShot(page, "portrait-after");
    expect(errors).toEqual([]);
  });

  test("landscape and browser back restore the room; desktop has no entry", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(`${PAGE}?lang=en`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__bedroom);
    await immersiveShot(page, "landscape-before");
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await page.locator("#immersiveEnter").click();
    await expect(page.locator("#immersiveExit")).toBeVisible();
    const state = await page.evaluate(() => ({ width: document.querySelector(".room").getBoundingClientRect().width, height: document.querySelector(".room").getBoundingClientRect().height, canvas: [document.querySelector("#stage canvas").width, document.querySelector("#stage canvas").height], overflow: document.documentElement.scrollWidth - innerWidth }));
    expect(state).toEqual({ width: 844, height: 390, canvas: [1266, 585], overflow: 0 });
    await immersiveShot(page, "landscape-full-day");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.querySelector("#stage canvas").height === 1266);
    await expect(page.locator(".room")).toHaveClass(/is-immersive/);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForFunction(() => document.querySelector("#stage canvas").width === 1266);
    await page.locator('#moodRow button[data-mood="series"]').click();
    await page.waitForFunction(() => window.__bedroom.info().mood === "series");
    await immersiveShot(page, "landscape-full-night");
    await page.goBack(); await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await immersiveShot(page, "landscape-after");
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("#immersiveEnter"), "the full-screen button shows on desktop too (2026-11-17)").toBeVisible();
    expect(errors).toEqual([]);
  });

  test("the immersive door reaches Room 01", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
    await enter(page, { width: 390 });
    await page.locator("#immersiveEnter").click();
    await page.locator("#immersiveDoor").click();
    await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
    await chooseRoom01(page);
    await expect(page).toHaveURL(/roomverse-3d\/?\?lang=zh&from=room02/, { timeout: 15000 });
    expect(errors).toEqual([]);
  });

  test("browser back keeps a Room 01 arrival in Room 02", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?lang=zh&from=room01`);
    await page.waitForFunction(() => window.__bedroom);
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await page.locator("#immersiveEnter").click();
    await page.goBack();
    await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await expect(page).toHaveURL(/bedroom\/?\?lang=zh&from=room01/);
    expect(errors).toEqual([]);
  });
});
// The room opens standing in the middle; tests about the corner looks walk to the corner first.
async function toCorner(page) {
  await page.locator('#viewRow button[data-look="work"]').click();
  await page.waitForFunction(() => !window.__bedroom.info().centred && window.__bedroom.camera.position.y > 1.95 && window.__bedroom.looks().name === "work", null, { timeout: 8000 });
  await page.waitForTimeout(200);
}

test("studio shell has the planned size, window, door and three floor zones", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await enter(page);
  const info = await page.evaluate(() => window.__bedroom.info());
  expect(info.room).toEqual({ w: 4, d: 5, h: 2.6 });
  expect(info.floor.w).toBeCloseTo(4, 2);
  expect(info.floor.d).toBeCloseTo(5, 2);
  expect(info.window).toEqual({ w: 1.6, h: 1.3, sill: .9, x: 0 });
  expect(info.door.w).toBeCloseTo(.9, 2);
  expect(info.door.h).toBeCloseTo(2.05, 2);
  expect(info.zones).toEqual(["zone-sleep-rug", "zone-lounge-rug"]); // no rug under the desk chair: nobody lays one there
  expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices); // full-room geometry ceiling; the settled scene now includes the procedural sofa, cushions and loaded room assets
  expect(info.lights).toBe(10); // daylight (3) plus the bedside lamp and the screen, which glow for real in the moods, the desk downlight, three more (the track light: plaque, bed, print) and the bed-side downlight (Paul 2026-11-19)
  expect(errors).toEqual([]);
});

test("camera starts and stays inside the room across the whole orbit arc", async ({ page }) => {
  await enter(page);
  const { camera, reach } = await page.evaluate(() => ({ camera: window.__bedroom.info().camera, reach: window.__bedroom.reach() }));
  for (const [x, y, z] of [camera, reach.min, reach.max]) {
    expect(Math.abs(x)).toBeLessThan(1.95);
    expect(Math.abs(z)).toBeLessThan(2.45);
    expect(y).toBeGreaterThan(.3);
    expect(y).toBeLessThan(2.5);
  }
});

test("dragging turns the head within a limit and the camera never moves", async ({ page }) => {
  await enter(page);
  await toCorner(page);
  const before = await page.evaluate(() => window.__bedroom.info().camera);
  const box = await page.locator("#stage canvas").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 900, box.y + box.height / 2 + 600, { steps: 8 });
  await page.mouse.up();
  await page.waitForFunction(() => { const y = window.__bedroom.controls.look.yaw, prev = window.__lastYaw; window.__lastYaw = y; return prev === y; }, null, { timeout: 8000, polling: 200 }); // the release glide has finished
  const after = await page.evaluate(() => { const c = window.__bedroom.controls; return { cam: window.__bedroom.info().camera, dy: c.look.yaw - c.look0.yaw, dp: c.look.pitch - c.look0.pitch, lim: c.limit }; });
  expect(after.cam).toEqual(before);
  expect(Math.abs(after.dy)).toBeCloseTo(after.lim.yaw, 3); // pushed to the end of the allowed turn, not beyond it
  expect(Math.abs(after.dp)).toBeCloseTo(after.lim.pitch, 3);
});

test("the painted window view loads for day and night and always fills the window", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.windowArt().loaded);
  let art = await page.evaluate(() => window.__bedroom.windowArt());
  expect(art.time).toBe("day");
  expect(art.pixels).toEqual([1600, 1000]);
  expect(art.covers).toEqual([true, true, true]); // home, and both ends of the orbit arc
  expect(await page.evaluate(() => window.__bedroom.setTime("night"))).toBe(true);
  art = await page.evaluate(() => window.__bedroom.windowArt());
  expect(art.time).toBe("night");
  expect(art.pixels).toEqual([1600, 1000]);
});

test("the bed has real sizes, stands on the floor beside the wall and clears the window and door", async ({ page }) => {
  await enter(page);
  const { bed, vertices } = await page.evaluate(() => window.__bedroom.info());
  const [x0, y0, z0] = bed.min, [x1, y1, z1] = bed.max;
  expect(bed.mattressTop).toBeCloseTo(.48, 2);
  expect(y0).toBeCloseTo(0, 2); // legs on the floor
  expect(x1 - x0).toBeGreaterThan(1.8); // a 1.5 m double bed plus the bedside table
  expect(x1).toBeLessThanOrEqual(2.001); // inside the east wall (the duvet drape just touches it; 1 mm for float error)
  expect(z0).toBeGreaterThan(-2.501); // inside the north wall
  expect(z1 - z0).toBeLessThan(2.55); expect(z1 - z0).toBeGreaterThan(2.3); // a 2.3 m mattress (a 2 m sleeper fits with room for the pillow) on a slightly larger frame, plus the headboard
  expect(x0).toBeGreaterThan(-.1); // the bedside table stays well clear of the door side of the room
  expect(y1).toBeLessThan(1.1); // headboard under the window sill height + a little, never blocks the glass
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
});

test("the work zone: desk at 75 cm, ultrawide monitor above it, chair seat at 48 cm, all inside the room and clear of the bed", async ({ page }) => {
  await enter(page);
  const { desk, work, vertices } = await page.evaluate(() => window.__bedroom.info());
  expect(desk.top).toBeCloseTo(.75, 2);
  expect(desk.seat).toBeCloseTo(.48, 2);
  const m = desk.monitor, mw = Math.max(m.max[0] - m.min[0], m.max[2] - m.min[2]);
  expect(mw).toBeCloseTo(1.19, 1); // a 49-inch 32:9 curved panel is about 119 cm wide
  expect(m.min[1]).toBeGreaterThan(.8); // the panel floats above the desk, not through it
  expect(m.max[1]).toBeLessThan(1.3);
  for (const n of ["desk", "chair"]) {
    const { min, max } = work[n];
    expect(min[0]).toBeGreaterThan(-2.001); expect(max[0]).toBeLessThan(.6); // west half, never reaches the bed (x > .85)
    expect(min[2]).toBeGreaterThan(-2.501); expect(max[2]).toBeLessThan(-.5);
    expect(min[1]).toBeGreaterThan(-.001);
  }
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
});

test("the walnut chair and EVA soles meet their supports and the bedside pillow keeps its cord", async ({ page }) => {
  await enter(page);
  const fit = await page.evaluate(() => window.__bedroom.finishFit());
  expect(fit.chair.seatMm).toBeCloseTo(480, 1);
  expect(fit.chair.seatEmbedMm).toBeCloseTo(2, 1);
  expect(fit.chair.legs).toHaveLength(4);
  for (const leg of fit.chair.legs) {
    for (const gap of leg.soleMm) expect(Math.abs(gap)).toBeLessThan(.1);
    for (const depth of leg.embedMm) expect(depth).toBeCloseTo(15, 1);
  }
  expect(fit.soles).toHaveLength(2);
  for (const sole of fit.soles) {
    expect(sole.samples).toBeGreaterThan(30);
    expect(sole.minMm).toBeGreaterThanOrEqual(-.1);
    expect(sole.maxMm).toBeLessThanOrEqual(.1);
  }
  expect(fit.pipingRadiusMm).toBeCloseTo(3.65, 2);
});

test("the keyboard and mouse sit on the mat and clear every desktop set", async ({ page }) => {
  await enter(page);
  for (const set of ["minimal", "coffee", "gamer", "creative"]) {
    const fit = await page.evaluate(async value => {
      if (!await window.__bedroom.setChoice("desktop", value)) throw new Error(value);
      return window.__bedroom.deskFit();
    }, set);
    expect(fit.supplies.map(item => item.name)).toEqual(["matchbox", "vitamin-white", "vitamin-orange"]);
    for (const item of fit.supplies) {
      const label = set + " " + item.name;
      expect(item.gapMm, label + " on desk").toBeCloseTo(-1, 1);
      expect(item.insetMm, label + " inside desk").toBeGreaterThan(10);
      expect(item.nearestMm, label + " clearance").toBeGreaterThan(10);
    }
    for (const item of ["keyboard", "mouse"]) {
      const label = set + " " + item;
      expect(fit[item].gapMm, label + " on mat").toBeCloseTo(0, 1);
      expect(fit[item].insetMm, label + " clear of rolled edge").toBeGreaterThan(10);
      expect(fit[item].nearestMm, label + " clear of neighbours").toBeGreaterThan(10);
    }
  }
});

test("a brandless takeaway coffee sits on the desk clear of the keyboard and hides beside the espresso setup", async ({ page }) => {
  await enter(page);
  let { desk, choices } = await page.evaluate(() => window.__bedroom.info());
  if (SWITCH_QA) {
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-takeaway-coffee-1440.png` });
    await page.evaluate(() => window.__bedroom.lookTo("work"));
    await page.waitForTimeout(300);
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-takeaway-coffee-desk-1440.png` });
    await page.evaluate(() => { window.__bedroom.camera.zoom = 2.2; window.__bedroom.camera.updateProjectionMatrix(); window.__bedroom.render(); });
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-takeaway-coffee-detail-1440.png` });
    await page.evaluate(() => { window.__bedroom.camera.zoom = 1.35; window.__bedroom.camera.updateProjectionMatrix(); window.__bedroom.render(); });
    await page.evaluate(() => window.__bedroom.lookTo("center"));
  }
  expect(choices.desktop).toBe("minimal");
  expect(desk.takeawayCoffee.visible).toBe(true);
  expect(desk.takeawayCoffee.meshes).toBe(1); // cup, sleeve and lid share one textured mesh/draw call
  expect(desk.takeawayCoffee.baseY).toBeCloseTo(desk.top, 3); // cup base rests on the 75 cm desktop
  expect(desk.takeawayCoffee.height).toBeGreaterThan(.11); expect(desk.takeawayCoffee.height).toBeLessThan(.14);
  expect(desk.takeawayCoffee.clearsKeyboard).toBe(true);
  expect(desk.takeawayCoffee.clearsMouse).toBe(true);
  if (SWITCH_QA) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.__bedroom.resize());
    await page.waitForTimeout(250);
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-takeaway-coffee-390.png` });
  }
  expect(await page.evaluate(() => window.__bedroom.setChoice("desktop", "coffee"))).toBe(true);
  desk = (await page.evaluate(() => window.__bedroom.info())).desk;
  expect(desk.takeawayCoffee.visible).toBe(false); // this set already has its own ceramic cup and mug
  expect(await page.evaluate(() => window.__bedroom.setChoice("desktop", "gamer"))).toBe(true);
  desk = (await page.evaluate(() => window.__bedroom.info())).desk;
  expect(desk.takeawayCoffee.visible).toBe(true);
});

test("the lounge: real sofa and table heights, 33 cm gap, TV on a low console, shelf under the ceiling, nothing crosses the bed or the door", async ({ page }) => {
  await enter(page);
  const { lounge, tvPanel, shelfClash, vertices } = await page.evaluate(() => window.__bedroom.info());
  const sofa = lounge.sofa;
  expect(sofa.max[0] - sofa.min[0]).toBeGreaterThan(.7); expect(sofa.max[0] - sofa.min[0]).toBeLessThan(1.05); // seat depth plus back, under a metre
  expect(sofa.max[2] - sofa.min[2]).toBeCloseTo(1.6, 1); // a 2-seater, 160 cm wide
  expect(sofa.max[1]).toBeGreaterThan(.7); expect(sofa.max[1]).toBeLessThan(1.0); // back at about 80-90 cm
  expect(tvPanel.min[1]).toBeGreaterThan(.45); // panel sits above the 45 cm console
  expect(tvPanel.max[1] - tvPanel.min[1]).toBeCloseTo(.55, 1);
  expect(lounge.bookshelf.max[1]).toBeLessThan(2.3); // the box and plant stored on top stay well under the 2.6 m ceiling
  expect(shelfClash).toEqual([]); // no book, frame, box or plant passes through a shelf board
  for (const [n, b] of Object.entries(lounge)) {
    expect(b.min[0], n).toBeGreaterThan(-2.001); expect(b.max[0], n).toBeLessThan(2.0);
    expect(b.max[2], n).toBeLessThan(2.5); expect(b.min[1], n).toBeGreaterThan(-.001);
  }
  expect(lounge.sofa.min[2]).toBeGreaterThan(-.45); // sofa starts past the foot of the bed (z = -0.46)
  expect(lounge.bookshelf.max[0]).toBeLessThan(-1.65); // stays clear of the door frame (x from -1.6)
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
});

for (const width of [390, 1440]) {
  test(`Room 02 bookshelf keeps its portrait and clearance in all three layouts at ${width}px`, async ({ page }) => {
    await enter(page, { width });
    const file = width === 390 ? "room02-shelf-cat-mobile-v1.webp" : "room02-shelf-cat-v1.webp";
    await page.waitForFunction((name) => window.__bedroom.info().shelfPhoto === name, file);
    const layouts = {
      airy: ["journals", "ceramic", "journals", "ceramic"],
      library: ["full", "hardbacks", "full", "hardbacks"],
      mixed: ["full", "hardbacks", "ceramic", "journals"],
    };
    for (const [layout, styles] of Object.entries(layouts)) {
      expect(await page.evaluate((key) => window.__bedroom.setChoice("shelf", key), layout)).toBe(true);
      const info = await page.evaluate(() => window.__bedroom.info());
      expect(info.shelfPhoto).toBe(file);
      expect(info.shelfRows.map(row => row.style)).toEqual(styles);
      for (const row of info.shelfRows) {
        expect(row.depthMm).toBeGreaterThan(180);
        expect(row.depthMm).toBeLessThan(284);
      }
      expect(info.shelfClash).toEqual([]);
      expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices);
    }
  });
}

test("Room 02 sofa is procedural, keeps the five covers and pillow anchors, and does not request either unverified sofa GLB", async ({ page }) => {
  const sofaRequests = [];
  page.on("request", (request) => { if (/sofa-(?:hunyuan|japandi)-v1\.glb/.test(request.url())) sofaRequests.push(request.url()); });
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().sofaAsset.pillows.every(Boolean));
  const colors = { slate: "#8197ab", sand: "#e2cfae", moss: "#9aab8a", charcoal: "#666a72", terracotta: "#cf8f74" };
  let { sofaAsset, lounge, vertices } = await page.evaluate(() => window.__bedroom.info());
  expect(sofaAsset.source).toBe("procedural");
  expect(sofaAsset.legs).toBe(4);
  expect(sofaAsset.seatHeight).toBeCloseTo(.44, 2);
  expect(sofaAsset.backHeight).toBeCloseTo(.82, 2);
  expect(lounge.sofa.max[0] - lounge.sofa.min[0]).toBeCloseTo(.85, 1);
  expect(lounge.sofa.max[2] - lounge.sofa.min[2]).toBeCloseTo(1.6, 1);
  expect(sofaAsset.vertices).toBeLessThan(12000);
  expect(sofaAsset.triangles).toBeLessThan(4000);
  const fixedLegColor = sofaAsset.legColor;
  const cushionColors = sofaAsset.pillows.map(({ color }) => color);
  expect(sofaAsset.pillows.map(({ name, position }) => [name, position])).toEqual([
    ["sofa-cushion-diamond", [-.4, .62, -.11]], ["sofa-cushion-lumbar", [.34, .55, -.11]],
  ]);
  for (const { bottomY } of sofaAsset.pillows) {
    expect(bottomY).toBeGreaterThan(sofaAsset.seatHeight - .016); // the low corner compresses only the top of the seat
    expect(bottomY).toBeLessThan(sofaAsset.seatHeight - .004); // enough contact to carry the cushion
  }
  for (const [choice, color] of Object.entries(colors)) {
    expect(await page.evaluate((key) => window.__bedroom.setChoice("sofa", key), choice)).toBe(true);
    sofaAsset = (await page.evaluate(() => window.__bedroom.info())).sofaAsset;
    expect(sofaAsset.coverColor).toBe(color);
    expect(sofaAsset.legColor).toBe(fixedLegColor);
    expect(sofaAsset.pillows.map(({ color }) => color)).toEqual(cushionColors);
  }
  ({ vertices } = await page.evaluate(() => window.__bedroom.info()));
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
  expect(sofaRequests).toEqual([]);
});

test("lived-in details: posters hang above the TV inside the wall, the plant stands clear of desk and TV", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().posters.loaded);
  await page.waitForFunction(() => window.__bedroom.info().coffeeCornerFit);
  const { posters, plant, tvPanel, work, lounge, coffeeCornerFit } = await page.evaluate(() => window.__bedroom.info());
  for (const key of ["bagSeatMm", "canSeatMm", "lidSeatMm", "scoopSeatMm"]) {
    expect(Math.abs(coffeeCornerFit[key]), key).toBeLessThan(1);
  }
  expect(coffeeCornerFit.cabinetMarginMm).toBeGreaterThan(4);
  expect(coffeeCornerFit.machineGapMm).toBeGreaterThan(5);
  expect(coffeeCornerFit.headroomMm).toBeGreaterThan(10);
  expect(posters.set).toBe("C");
  expect(posters.min[1]).toBeGreaterThan(1.4); // over the desk, well above the monitor
  expect(posters.min[2]).toBeGreaterThan(work.desk.min[2] - .1); expect(posters.max[2]).toBeLessThan(work.desk.max[2] + .1); // within the desk's length
  expect(posters.max[1]).toBeLessThan(2.3);
  expect(posters.min[0]).toBeGreaterThan(-2.001); expect(posters.max[0]).toBeLessThan(-1.95); // flat on the west wall
  expect(plant.min[1]).toBeGreaterThan(-.001); expect(plant.min[1]).toBeLessThan(.01); // on the floor
  expect(plant.min[0]).toBeGreaterThan(-2.0);
  expect(plant.min[2]).toBeGreaterThan(work.desk.max[2]); // between the desk ...
  expect(plant.max[2]).toBeLessThan(lounge["tv-unit"].min[2]); // ... and the TV
  for (const set of ["A", "B"]) {
    expect(await page.evaluate((s) => window.__bedroom.setPosters(s), set)).toBe(true);
    expect((await page.evaluate(() => window.__bedroom.info().posters)).set).toBe(set);
  }
});

test("six moods: buttons switch window, blind and lamps, and no mood is blown out or crushed to black", async ({ page }) => {
  await enter(page);
  await expect(page.locator("#moodRow button[data-mood]")).toHaveCount(6); await expect(page.locator("#moodRow button[data-shuffle]")).toHaveCount(1);
  const expected = { focus: ["day", .18], weekend: ["day", .45], golden: ["day", .08], night: ["night", .18], sunday: ["day", .46], series: ["night", .5] };
  for (const [mood, [time, blind]] of Object.entries(expected)) {
    await page.locator(`#moodRow button[data-mood="${mood}"]`).click();
    await page.waitForFunction(([m, t]) => window.__bedroom.info().mood === m && window.__bedroom.windowArt().loaded && window.__bedroom.windowArt().time === t, [mood, time]); // the night picture arrives a moment after the button
    await expect(page.locator(`#moodRow button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#why")).not.toBeEmpty();
    const { info, art, light } = await page.evaluate(() => ({ info: window.__bedroom.info(), art: window.__bedroom.windowArt(), light: window.__bedroom.brightness() }));
    expect(art.time, mood).toBe(time);
    expect(info.blind, mood).toBeCloseTo(blind, 2);
    expect(light, mood).toBeGreaterThan(30);
    expect(light, mood).toBeLessThan(215);
  }
});

test("series night ceiling fixture is visibly off while every other mood keeps its original finish and geometry", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await enter(page);
  await page.waitForFunction(() => {
    const info = window.__bedroom.info();
    return Object.values(info.painted).every(Boolean) && window.__bedroom.robotState().loaded && info.sofaAsset.source === "procedural" && info.vertices > 50000;
  }, null, { timeout: 60000 });
  let previous = -1, stable = 0;
  while (stable < 4) {
    const vertices = await page.evaluate(() => window.__bedroom.info().vertices);
    stable = vertices === previous ? stable + 1 : 0;
    previous = vertices;
    await page.waitForTimeout(250);
  }
  const initial = await page.evaluate(() => window.__bedroom.info());
  const expected = { focus: [1.05, .2, 4.8], weekend: [.3, .14, 4.5], golden: [0, .08, 3.4], night: [0, 0, 1.5], sunday: [0, 0, 1.2], series: [0, 0, 0] };
  for (const [mood, [intensity, glow, fill]] of Object.entries(expected)) {
    await page.evaluate((name) => window.__bedroom.setMood(name), mood);
    const { ceilingLamp, fillIntensity, vertices, meshes, boardStory: { sneakers } } = await page.evaluate(() => window.__bedroom.info());
    expect(ceilingLamp.emissiveIntensity, mood).toBeCloseTo(intensity, 5);
    expect(ceilingLamp.glowOpacity, `${mood} ceiling pool`).toBeCloseTo(glow, 5);
    expect(ceilingLamp.color, mood).toBe("#f4efe6");
    expect(fillIntensity, `${mood} room fill`).toBeCloseTo(fill, 5);
    const phonePlanes = mood === "series" ? 2 : mood === "night" || mood === "sunday" ? 1 : 0; // screen plus notification glow, or the screen alone (the moon at night, the sent message on Sunday)
    const away = mood === "golden" ? sneakers : { vertices: 0, meshes: 0 }; // golden hour: the sneakers have gone to the gym
    const tvPlanes = mood === "weekend" || mood === "night" || mood === "series" ? 2 : 0; // a lit TV adds its wall halo and floor pool of light (hidden, and not counted, while it is off)
    expect(vertices, `${mood} vertex count`).toBe(initial.vertices + 4 * phonePlanes + 4 * tvPlanes - away.vertices);
    expect(meshes, `${mood} mesh count`).toBe(initial.meshes + phonePlanes + tvPlanes - away.meshes);
  }
  expect(errors).toEqual([]);
});

test("vinyl corner: console under the sill, records inside their cubbies, record on the platter, clear of desk, chair and bed", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => {
    const info = window.__bedroom.info();
    return Object.values(info.painted).every(Boolean) && window.__bedroom.robotState().loaded && info.bedsidePocket.mugLoaded;
  }, null, { timeout: 60000 });
  let lastVertices = -1, stableFrames = 0;
  while (stableFrames < 4) {
    const vertices = await page.evaluate(() => window.__bedroom.info().vertices);
    stableFrames = vertices === lastVertices ? stableFrames + 1 : 0;
    lastVertices = vertices;
    await page.waitForTimeout(250);
  }
  const sceneInfo = await page.evaluate(() => window.__bedroom.info());
  const { vinyl, work, bed } = sceneInfo;
  expect(vinyl.min[1]).toBeGreaterThan(-.001); expect(vinyl.min[1]).toBeLessThan(.01); // legs on the floor
  expect(vinyl.max[1]).toBeLessThan(.9); // speakers stay under the 90 cm window sill
  expect(vinyl.min[2]).toBeGreaterThan(-2.501); // against the north wall, not through it
  expect(vinyl.sleevesMinY).toBeCloseTo(.145, 4); // standing on the lower board (top face 14.5 cm) ...
  expect(vinyl.sleevesMaxY).toBeLessThan(.476); // ... and under the top board (lower face 47.5 cm)
  expect(vinyl.recordY).toBeGreaterThan(.584); // the record lies on the platter, not inside it
  expect(vinyl.min[0]).toBeGreaterThan(work.desk.max[0]); // east of the desk
  expect(vinyl.max[2]).toBeLessThan(work.chair.min[2] + .001); // the chair stays in front of it
  expect(vinyl.max[0]).toBeLessThan(bed.min[0]); // west of the bedside table
  expect(vinyl.speakers.meshes).toBe(2); // walnut body and vertex-coloured driver details are each one merged draw call
  expect(vinyl.speakers.vertices).toBeLessThan(7000); /* 1200 before the detailed restyle of 2026-11-20 (now about 6000 for the pair: bolts, rings, frame, domes) (Paul: vertex counts no longer limit polish) */ // simplified baffle edges and radial detail keep full-load room geometry within budget
  expect(sceneInfo.vertices, "full loaded Room 02 geometry stays under the existing 62,000 vertex ceiling").toBeLessThanOrEqual(CAPS.vertices);
  expect(vinyl.speakers.cabinetRoughness).toBeGreaterThanOrEqual(.7); // matte veneer, not a polished plastic block
  expect(vinyl.speakers.baffleRoughness).toBeGreaterThanOrEqual(.7);
  for (const unit of vinyl.speakers.units) {
    expect(unit.size[0]).toBeCloseTo(.16, 3);
    expect(unit.size[1]).toBeCloseTo(.25, 3);
    expect(unit.size[2]).toBeCloseTo(.18, 3);
    expect(unit.min[1]).toBeCloseTo(.5, 3); // cabinet feet sit directly on the console top
    expect(unit.max[1]).toBeLessThan(.9); // the pair remains beneath the sill
  }
  if (SWITCH_QA) {
    await page.evaluate(() => window.__bedroom.lookTo("work"));
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-speakers-1440.png` });
    await page.evaluate(() => { const camera = window.__bedroom.camera; camera.position.set(-.7, .76, -1.35); camera.lookAt(-.7, .62, -2.29); window.__bedroom.render(); });
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-speakers-detail-1440.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => window.innerWidth === 390);
    await page.evaluate(() => window.__bedroom.lookTo("work"));
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/room02-speakers-390.png` });
  }
});

test("Brooklyn radiators fit in the window bay and tucked work corner without intersecting furniture", async ({ page }) => {
  await enter(page);
  const { radiators, window, vinyl, vertices, meshes, drawCalls } = await page.evaluate(() => window.__bedroom.info());
  console.log(JSON.stringify({ vertices, meshes, drawCalls, radiators }));
  expect(radiators.map((item) => item.name)).toEqual(["brooklyn-radiator", "brooklyn-radiator-nook"]);
  const [windowBay, nook] = radiators;
  for (const radiator of radiators) {
    expect(radiator.meshes).toBe(1);
    expect(radiator.vertices).toBeLessThan(1200);
    expect(radiator.min[1]).toBeGreaterThanOrEqual(-.001); // return pipe reaches the floor without sinking through it
    expect(radiator.max[1]).toBeLessThan(window.sill); // both stay below the window sill
    expect(radiator.wallGap).toBeGreaterThanOrEqual(.02); // mounted in front of its wall, not through it
  }
  expect(windowBay.clearances["vinyl-corner"]).toBeGreaterThanOrEqual(.08); // clear of the record console
  expect(windowBay.bedGap).toBeGreaterThanOrEqual(.08); // clear of the actual bed frame footprint
  for (const name of ["desk", "chair", "bed-frame", "vinyl-corner", "sofa", "tv-unit"]) {
    expect(nook.clearances[name], `easter-egg radiator clears ${name}`).toBeGreaterThanOrEqual(.08);
  }
  expect(vinyl.min[1]).toBeLessThan(.01); // existing console remains grounded
});

test("the bedside paddle toggles the ceiling track with an off-state locator, while the desk switch stays local", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().switches.bed.trackSpotsOn === 3);
  let state = await page.evaluate(() => window.__bedroom.info().switches);
  expect(state.bed.on).toBe(true); // focus mood turns the ceiling track on
  expect(state.bed.trackSpotsOn).toBe(3);
  expect(state.bed.trackLensEmissive).toBeGreaterThan(0);
  expect(state.bed.locatorLit).toBe(false);
  expect(state.desk.on).toBe(true); // focus mood lights the task area
  const bedsideLampBefore = state.bed.bedLamp;
  await page.evaluate(() => window.__bedroom.toggleLightSwitch("bed"));
  state = await page.evaluate(() => window.__bedroom.info().switches);
  expect(state.bed.on).toBe(false);
  expect(state.bed.trackSpotsOn).toBe(0);
  expect(state.bed.trackLensEmissive).toBe(0);
  expect(state.bed.locatorLit).toBe(true); // locator is lit while the switched load is off
  expect(state.bed.bedLamp).toBe(bedsideLampBefore); // the lamp keeps its own control
  await page.evaluate(() => window.__bedroom.toggleLightSwitch("desk"));
  state = await page.evaluate(() => window.__bedroom.info().switches);
  expect(state.desk.on).toBe(false);
  expect(state.desk.deskSpot).toBe(0);
  await page.evaluate(() => window.__bedroom.setMood("series"));
  state = await page.evaluate(() => window.__bedroom.info().switches);
  expect(state.bed.on).toBe(true);
  expect(state.bed.trackSpotsOn).toBe(3);
  expect(state.bed.trackLensEmissive).toBeGreaterThan(0);
  expect(state.bed.locatorLit).toBe(false);
  expect(state.desk.on).toBe(true);
  expect(state.bed.bedLamp).toBeGreaterThan(0);
  expect(state.desk.deskSpot).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__bedroom.toggleLightSwitch("unknown"))).toBe(false);
});

test("the physical bedside and desk switch plates respond to pointer taps", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().switches.bed.trackSpotsOn === 3);
  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  await page.evaluate(() => window.__bedroom.lookTo("bed"));
  let bedSwitch = await page.evaluate(() => window.__bedroom.info().switches.bed);
  if (SWITCH_QA) await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-track-on-1440.png` });
  if (SWITCH_QA) {
    await page.evaluate(() => { const c = window.__bedroom.camera; c.position.set(1.22, 1.16, -1.5); c.lookAt(1.22, 1.115, -2.5); window.__bedroom.render(); });
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-switch-detail-1440.png` });
    await page.evaluate(() => window.__bedroom.lookTo("bed"));
    bedSwitch = await page.evaluate(() => window.__bedroom.info().switches.bed);
  }
  await page.mouse.click(bounds.x + (bedSwitch.ndc[0] + 1) * bounds.width / 2, bounds.y + (1 - bedSwitch.ndc[1]) * bounds.height / 2);
  await expect.poll(() => page.evaluate(() => window.__bedroom.info().switches.bed.on)).toBe(false);
  if (SWITCH_QA) {
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-track-off-1440.png` });
    await page.evaluate(() => { const c = window.__bedroom.camera; c.position.set(1.22, 1.16, -1.5); c.lookAt(1.22, 1.115, -2.5); window.__bedroom.render(); });
    await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-switch-locator-lit-detail-1440.png` });
  }
  await page.evaluate(() => window.__bedroom.lookTo("work"));
  const deskSwitch = await page.evaluate(() => window.__bedroom.info().switches.desk);
  await page.mouse.click(bounds.x + (deskSwitch.ndc[0] + 1) * bounds.width / 2, bounds.y + (1 - deskSwitch.ndc[1]) * bounds.height / 2);
  await expect.poll(() => page.evaluate(() => window.__bedroom.info().switches.desk.on)).toBe(false);
});

test("the mobile bedside switch stays compact and sits below the bed poster", async ({ page }) => {
  await enter(page, { width: 390 });
  await page.waitForFunction(() => window.__bedroom.info().switches.bed.trackSpotsOn === 3);
  await expect(page.locator(".bed-switch-shortcut")).toHaveCount(0);
  const info = await page.evaluate(() => window.__bedroom.info());
  expect(info.switches.bed.center[0]).toBeCloseTo(1.22, 2);
  expect(info.switches.bed.center[1]).toBeLessThan(info.bedPosterBox.min[1] - .02);
  await page.evaluate(() => window.__bedroom.lookTo("bed"));
  if (SWITCH_QA) await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-track-on-390.png` });
  await page.evaluate(() => window.__bedroom.toggleLightSwitch("bed"));
  if (SWITCH_QA) await page.locator("#stage").screenshot({ path: `${SWITCH_QA}/bedside-track-off-390.png` });
});

test("round-1 swaps: every button changes the room, and the basketball print hangs over the bed without ever doubling", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().posters.loaded);
  let info = await page.evaluate(() => window.__bedroom.info());
  expect(info.bedPoster).toBe("A1-v2");
  const bp = info.bedPosterBox;
  expect(bp.min[2]).toBeGreaterThan(-2.501); expect(bp.max[2]).toBeLessThan(-2.45); // flat on the window wall
  expect(bp.min[1]).toBeGreaterThan(1.05); // clear above the headboard (top at 1.01 m)
  expect(bp.max[1]).toBeLessThan(2.3);
  expect(bp.min[0]).toBeGreaterThan(.85); // clear of the window frame (x up to .85) ...
  expect(bp.max[0]).toBeLessThan(2.0); // ... and inside the east wall
  const choices = await page.evaluate(() => window.__bedroom.choices);
  for (const [kind, values] of Object.entries(choices)) {
    for (const v of [...values.slice(1), values[0]]) {
      await page.locator(`#swapGroups button[data-kind="${kind}"][data-choice="${v}"]`).click();
      await page.waitForFunction(([k, x]) => window.__bedroom.info().choices[k] === x, [kind, v]);
      await expect(page.locator(`#swapGroups button[data-kind="${kind}"][data-choice="${v}"]`)).toHaveAttribute("aria-pressed", "true");
    }
  }
  await page.locator('#swapGroups button[data-kind="posters"][data-choice="A"]').click();
  await page.waitForFunction(() => window.__bedroom.info().choices.posters === "A");
  expect((await page.evaluate(() => window.__bedroom.info())).bedPoster).toBe("C2-v1"); // the sport set is on the TV wall, so the bed wall changes
  await page.locator('#swapGroups button[data-kind="window"][data-choice="linen"]').click();
  expect((await page.evaluate(() => window.__bedroom.info())).curtains).toBe(true);
  await page.locator('#swapGroups button[data-kind="wall"][data-choice="slate"]').click();
  expect((await page.evaluate(() => window.__bedroom.info())).featureWall).toBe("#66717e");
});

for (const width of [1440, 390]) {
  test(`the house plaque hangs whole on the window wall and the overview shows all of it (${width})`, async ({ page }) => {
    await enter(page, { width });
    await page.waitForFunction(() => window.__bedroom.info().plaque.loaded);
    const { plaque, plaqueInView, desk } = await page.evaluate(() => window.__bedroom.info());
    expect(plaque.min[2]).toBeGreaterThan(-2.501); expect(plaque.max[2]).toBeLessThan(-2.45); // flat on the wall
    expect(plaque.min[0]).toBeGreaterThan(-2.0); expect(plaque.max[0]).toBeLessThan(-.86); // between the west wall and the window frame
    expect(plaque.min[1]).toBeGreaterThan(desk.monitor.max[1] + .2); // well above the monitor
    expect(plaqueInView).toBe(true);
  });
}

test("all 29 painted surfaces load (floor, wall, rugs, oak, fabrics, window frame and day/night foreground, ceiling glow, console skin, window dressings, screen, coffee machine, five book rows)", async ({ page }) => {
  const failed = [];
  page.on("requestfailed", (r) => failed.push(r.url()));
  page.on("response", (r) => { if (r.status() >= 400) failed.push(r.status() + " " + r.url()); });
  await enter(page);
  // Two of the 29 are fetched only when used (2026-11-17): the striped rug when a visitor picks it, and the night balcony picture when the room first goes to night.
  await page.waitForFunction(() => Object.keys(window.__bedroom.info().painted).length >= 27, null, { timeout: 60000 });
  const atStart = await page.evaluate(() => window.__bedroom.info().painted);
  expect(Object.keys(atStart).some((file) => file.includes("a1-living-rug")), "the striped rug is not fetched at the start").toBe(false);
  expect(Object.keys(atStart).some((file) => file.includes("window-foreground-night")), "the night balcony picture is not fetched at the start").toBe(false);
  await page.evaluate(() => window.__bedroom.setChoice("rug", "stripe"));
  await page.evaluate(() => window.__bedroom.setMood("night"));
  await page.waitForFunction(() => Object.keys(window.__bedroom.info().painted).length >= 29, null, { timeout: 60000 });
  const painted = await page.evaluate(() => window.__bedroom.info().painted);
  expect(Object.values(painted).every(Boolean)).toBe(true);
  expect(failed).toEqual([]);
  const { vertices } = await page.evaluate(() => window.__bedroom.info());
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
});

test("phone first screen: the random room button leads the mood grid, swap options open on tap, and the intro is short", async ({ page }) => {
  await enter(page, { width: 390 });
  const boxes = await page.locator("#moodRow button").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }));
  expect(boxes).toHaveLength(7);
  expect(boxes[0][1]).toBeLessThan(boxes[1][1]);
  expect(boxes[1][1]).toBe(boxes[2][1]); expect(boxes[3][1]).toBe(boxes[4][1]); expect(boxes[5][1]).toBe(boxes[6][1]); // random action first, then three pairs of moods
  expect(boxes[3][1]).toBeGreaterThan(boxes[1][1]);
  expect(boxes[1][0]).toBe(boxes[3][0]); expect(boxes[1][2]).toBe(boxes[2][2]); // aligned mood columns, equal widths
  expect(boxes[0][2]).toBeGreaterThanOrEqual(350); // the action spans the full phone row
  const randomButton = page.locator("#moodRow button").first();
  await expect(randomButton).toHaveAttribute("data-shuffle", "1");
  await page.locator("#lang").click();
  await expect(randomButton).toHaveText("Random room");
  await expect(randomButton).toHaveAccessibleName("Random room");
  await page.locator("#lang").click();
  expect(await page.locator("#swaps").evaluate((d) => d.open)).toBe(false);
  await expect(page.locator('#swapGroups button').first()).toBeHidden();
  await page.locator("#swapsTitle").click();
  await expect(page.locator('#swapGroups button').first()).toBeVisible();
  expect((await page.locator("#lead").innerText()).length).toBeLessThan(110);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); // no sideways scroll
  await enter(page, { width: 1440 });
  expect(await page.locator("#swaps").evaluate((d) => d.open)).toBe(true); // open on wide screens
});

test("TV corner: a rug in front of the TV, a game console resting inside the open bay of the cabinet", async ({ page }) => {
  await enter(page);
  const info = await page.evaluate(() => window.__bedroom.tvCorner());
  expect(info.rug.min[1]).toBeGreaterThan(0); expect(info.rug.max[1]).toBeLessThan(.02); // lies on the floor
  expect(info.rug.min[0]).toBeGreaterThan(info.unit.max[0] - .05); // starts right in front of the cabinet
  expect(info.rug.min[2]).toBeGreaterThan(-.01); expect(info.rug.max[2]).toBeLessThan(2.45); // inside the room, away from the door wall
  const c = info.console;
  expect(c.max[0] - c.min[0]).toBeGreaterThan(.26); expect(c.max[0] - c.min[0]).toBeLessThan(.32); // about 30 cm deep along the cabinet
  expect(c.max[1] - c.min[1]).toBeLessThan(.07); // a slim slab (5.3 cm plus the top plate)
  expect(c.min[1]).toBeGreaterThan(info.shelfTop - .002); // sits on the bay floor, not through it
  expect(c.max[1]).toBeLessThan(info.topUnderside); // fits under the cabinet top with the pad on it
  expect(c.min[2]).toBeGreaterThan(info.unit.min[2]); expect(c.max[2]).toBeLessThan(info.unit.max[2]); // inside the cabinet footprint
  const hits3d = (a, b) => [0, 1, 2].every((k) => a.min[k] < b.max[k] && a.max[k] > b.min[k]);
  for (const [name, box] of [["game-pad", info.pad], ["game-pad-dock", info.dock], ["tv-soundbar", info.soundbar]]) {
    expect(hits3d(box, info.tvPanel), `${name} must never clip into tv-panel`).toBe(false);
    expect(box.min[0], `${name} stays inside cabinet back`).toBeGreaterThan(info.cabinetTop.min[0]);
    expect(box.max[0], `${name} stays inside cabinet front edge`).toBeLessThanOrEqual(info.cabinetTop.max[0]);
    expect(box.min[2], `${name} stays inside cabinet left edge`).toBeGreaterThan(info.cabinetTop.min[2]);
    expect(box.max[2], `${name} stays inside cabinet right edge`).toBeLessThan(info.cabinetTop.max[2]);
  }
  expect(hits3d(info.pad, info.dock), "hero pad and docked P2 pad do not intersect").toBe(false);
  expect(hits3d(info.pad, info.cab), "hero pad clears the NYC taxi").toBe(false);
});

test("TV corner interaction: tapping the TV cycles modes and tapping the gamepad wakes the console into play mode", async ({ page }) => {
  await enter(page);
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.__bedroom.lookTo("tv"));
  await page.waitForFunction(() => window.__bedroom.looks().name === "tv");
  await page.waitForTimeout(300);
  const project = async (name) => {
    const t = await page.evaluate((n) => window.__bedroom.storyTargets()[n], name);
    const r = await page.locator("#stage canvas").boundingBox();
    return { x: r.x + ((t.x + 1) / 2) * r.width, y: r.y + ((1 - t.y) / 2) * r.height };
  };
  const tvPt = await project("tv-screen");
  await page.mouse.click(tvPt.x, tvPt.y);
  await expect(page.locator("#propStory")).toContainText("夜戰");
  expect((await page.evaluate(() => window.__bedroom.info().choices.tv))).toBe("play");
  await expect(page.locator('#swapGroups button[data-kind="tv"][data-choice="play"]')).toHaveAttribute("aria-pressed", "true");
  await page.mouse.click(tvPt.x, tvPt.y);
  expect((await page.evaluate(() => window.__bedroom.info().choices.tv))).toBe("game");
  await page.mouse.click(tvPt.x, tvPt.y);
  expect((await page.evaluate(() => window.__bedroom.info().choices.tv))).toBe("film");
  await page.mouse.click(tvPt.x, tvPt.y);
  expect((await page.evaluate(() => window.__bedroom.info().choices.tv))).toBe("off");
  const padPt = await project("game-pad");
  await page.mouse.click(padPt.x, padPt.y);
  expect((await page.evaluate(() => window.__bedroom.info().choices.tv))).toBe("play");
  await expect(page.locator("#propStory")).toContainText("HDMI");
});

test("rugs: each lies on the floor inside the room, none overlap, the runner clears the bed and the bedside table", async ({ page }) => {
  await enter(page);
  const r = await page.evaluate(() => window.__bedroom.rugs());
  const rugs = ["sleep", "lounge", "tv"];
  for (const n of rugs) {
    const b = r[n];
    expect(b.min[1], n).toBeGreaterThan(0); expect(b.max[1], n).toBeLessThan(.02);
    expect(b.min[0], n).toBeGreaterThan(-2.001); expect(b.max[0], n).toBeLessThan(2.001);
    expect(b.min[2], n).toBeGreaterThan(-2.501); expect(b.max[2], n).toBeLessThan(2.501);
  }
  for (let i = 0; i < rugs.length; i++) for (let j = i + 1; j < rugs.length; j++) {
    const a = r[rugs[i]], b = r[rugs[j]];
    const overlap = a.min[0] < b.max[0] && a.max[0] > b.min[0] && a.min[2] < b.max[2] && a.max[2] > b.min[2];
    expect(overlap, `${rugs[i]} vs ${rugs[j]}`).toBe(false);
  }
  expect(r.sleep.max[0]).toBeLessThan(r.bed.min[0] - .02); // beside the bed, not under it
  expect(r.sleep.min[2]).toBeGreaterThan(r.bedside.max[2]); // starts past the bedside table
});

test("phone: the room opens in the middle facing the window and plaque; the look buttons turn to the TV wall, the bed side and the desk", async ({ page }) => {
  await enter(page, { width: 390 });
  const inFrame = (v) => v.z < 1 && v.minX > -1.02 && v.maxX < 1.02 ? true : (v.z < 1 && v.x > -.9 && v.x < .9);
  expect(await page.evaluate(() => window.__bedroom.info().centred)).toBe(true);
  await expect(page.locator('#viewRow button[data-look="center"]')).toHaveAttribute("aria-pressed", "true");
  let v = await page.evaluate(() => window.__bedroom.inView(["window-glass", "house-plaque"]));
  for (const n of ["window-glass", "house-plaque"]) expect(inFrame(v[n]), "opening look: " + n).toBe(true);
  await page.locator('#viewRow button[data-look="tv"]').click();
  await page.waitForFunction(() => Math.abs(window.__bedroom.looks().yaw - .43) < .005, null, { timeout: 5000 });
  v = await page.evaluate(() => window.__bedroom.inView(["tv-panel", "bookshelf"]));
  expect(v["tv-panel"].x).toBeGreaterThan(-.7); expect(v["tv-panel"].x).toBeLessThan(.7); // the TV is near the middle of the frame
  await expect(page.locator('#viewRow button[data-look="tv"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('#viewRow button[data-look="bed"]').click();
  await page.waitForFunction(() => { const [x, y, z] = window.__bedroom.info().camera; return Math.hypot(x - .35, y - 1.5, z - .75) < .005; }, null, { timeout: 5000 }); // the bed look stands at the foot of the rug
  v = await page.evaluate(() => window.__bedroom.inView(["bed-mattress"]));
  expect(v["bed-mattress"].x).toBeGreaterThan(-.7); expect(v["bed-mattress"].x).toBeLessThan(.7);
  await page.locator('#viewRow button[data-look="work"]').click();
  await page.waitForFunction((w) => Math.abs(window.__bedroom.looks().yaw - w) < .005, .1, { timeout: 5000 }); // this test is the 390 phone: its desk look is [.1, .1, 1.4]; the desktop one is [.22, .12, 1.35]
  v = await page.evaluate(() => window.__bedroom.inView(["desk-top", "window-glass", "house-plaque"]));
  for (const n of ["desk-top", "window-glass", "house-plaque"]) expect(inFrame(v[n]), "desk look: " + n).toBe(true);
  // the corner looks share one camera spot. The test reads it as soon as the yaw is within .005, which can be a hair before the last frame of the glide, so compare to a millimetre instead of exactly
  await page.waitForFunction(() => { const [x, y, z] = window.__bedroom.info().camera; return Math.hypot(x - 1.8, y - 2.05, z - 2.38) < .0005; }, null, { timeout: 5000 }); // the bed look now stands elsewhere, so the camera walks back first
  const camera = await page.evaluate(() => window.__bedroom.info().camera);
  [1.8, 2.05, 2.38].forEach((value, i) => expect(camera[i]).toBeCloseTo(value, 3));
});

test("window: the painted frame replaces the boxes, the foreground layer sits outside and stays under the city picture's reach", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.windowParts().sash && window.__bedroom.windowParts().foreground);
  const w = await page.evaluate(() => window.__bedroom.windowParts());
  expect(w.boxesHidden).toBe(true); // the plain frame boxes are gone once the painted frame shows
  expect(w.sashBox.max[2]).toBeLessThan(-2.4); // the frame is in the wall plane (north wall at z = -2.5)
  expect(w.fgBox.max[2]).toBeLessThan(-2.5); // the foreground is outside the wall
  expect(w.fgBox.min[2]).toBeGreaterThan(-3.7); // and in front of the city plane (z = -3.7)
  expect(w.fgBox.min[1]).toBeLessThan(.95); expect(w.fgBox.max[1]).toBeGreaterThan(2.2); // it covers the whole window height
});

test("ceiling lamp and its glow sit on the ceiling; the console and pad skins lie on top of their shapes; the night foreground matches the day one", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.batch4().ready, null, { timeout: 60000 });
  const b = await page.evaluate(() => window.__bedroom.batch4());
  expect(b.lamp.max[1]).toBeLessThanOrEqual(2.601); expect(b.lamp.min[1]).toBeGreaterThan(2.2); // the ring lamp hangs under the ceiling, inside the room
  expect(Math.abs((b.lamp.min[0] + b.lamp.max[0]) / 2 - (b.glow.min[0] + b.glow.max[0]) / 2)).toBeLessThan(.02); // the pool of light is centred on the lamp,
  expect(Math.abs((b.lamp.min[2] + b.lamp.max[2]) / 2 - (b.glow.min[2] + b.glow.max[2]) / 2)).toBeLessThan(.02); // in both directions
  expect(b.glow.min[1]).toBeGreaterThan(2.59); expect(b.glow.max[1]).toBeLessThan(2.61); // a flat sheet under the ceiling
  expect(b.skin.min[1]).toBeGreaterThan(b.consoleTop - .002); expect(b.skin.max[1]).toBeLessThan(b.consoleTop + .01); // on the console's top plate
  expect(b.skin.min[0]).toBeGreaterThan(b.console.min[0] - .01); expect(b.skin.max[0]).toBeLessThan(b.console.max[0] + .01); // not wider than the console
  expect(b.fgNightLoaded).toBe(true);
  expect(await page.evaluate(() => window.__bedroom.setTime("night"))).toBe(true);
  const n = await page.evaluate(() => window.__bedroom.batch4());
  expect(n.fgIsNight).toBe(true);
});

test("bed soft goods: the duvet drapes over the mattress without touching the frame, the pillow rests on the mattress and not under the duvet", async ({ page }) => {
  await enter(page);
  const b = await page.evaluate(() => window.__bedroom.bedSoft());
  expect(b.duvet.min[1]).toBeGreaterThan(b.frame.max[1] + .02); // hangs clear above the frame top
  expect(b.duvet.max[1]).toBeLessThan(b.mattress.max[1] + .12); // a duvet is a few cm thick, not a block
  expect(b.duvet.min[0]).toBeGreaterThan(b.mattress.min[0] - .09); expect(b.duvet.max[0]).toBeLessThan(b.mattress.max[0] + .09); // hangs at the mattress edge
  expect(b.pillow.min[1]).toBeGreaterThan(b.mattress.max[1] - .03); expect(b.pillow.max[1]).toBeLessThan(b.mattress.max[1] + .2);
  expect(b.pillow.max[2]).toBeLessThan(b.duvet.min[2] + .32); // the pillow is at the head end; Codex's duvet turns back 25 cm at the head, so its fold begins under the pillow's front edge (the pillow crown is above the fold)
  expect(b.cushion).toBeNull(); // the grey cushion on the pillow was taken out
  expect(b.pillow2, "the second sleeping pillow is present").toBeTruthy();
  for (const pillow of [b.pillow, b.pillow2]) {
    expect(pillow.min[1]).toBeGreaterThan(b.mattress.max[1] - .02);
    expect(pillow.min[1]).toBeLessThan(b.mattress.max[1]);
  }
  expect(b.mustard, "the ochre lumbar stands in front of the sage throw").toBeTruthy();
  expect(b.sage, "the sage throw stands in front of the sleeping pillows").toBeTruthy();
  expect(b.mustard.min[1]).toBeGreaterThan(b.mattress.max[1] - .03);
  expect(b.mustard.max[1]).toBeLessThan(b.mattress.max[1] + .42);
  expect(b.sage.min[1]).toBeGreaterThan(b.mattress.max[1] - .03);
  expect(b.sage.max[1]).toBeLessThan(b.mattress.max[1] + .42);
  expect(b.sage.max[1], "the middle sage throw sits taller than the front lumbar").toBeGreaterThan(b.mustard.max[1]);
  expect(b.mustard.max[2], "the lumbar sits further forward than the sage throw").toBeGreaterThan(b.sage.max[2]);
  expect(b.throw.max[0]).toBeLessThan(2); // the folded wall edge stays inside the room
  expect(b.throw.max[2] - b.mattress.max[2]).toBeLessThan(.12); // the hem falls close to the foot
  expect(b.throw.min[1]).toBeGreaterThan(.18); // the hem hangs down over the foot and the sides, and stops above the feet
  expect(b.throw.max[1]).toBeLessThan(b.duvet.max[1] + .06); // it lies on the duvet, not a slab above it
  expect(b.throw.min[0]).toBeGreaterThan(b.mattress.min[0] - .4); expect(b.throw.max[0]).toBeLessThan(b.mattress.max[0] + .4); // the side drape stays near the mattress
  expect(b.throw.max[2] - b.throw.min[2]).toBeLessThan(.8); // a runner at the foot, not a second blanket
});

test("the sage throw and ochre lumbar sit in a three-tier bed layer", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.throwPillowFit()?.painted, null, { timeout: 30000 });
  const fit = await page.evaluate(() => window.__bedroom.throwPillowFit());
  expect(fit.sageColor, "greyed sage (2026-12-23)").toBe("#8b8c7a");
  expect(fit.mustardColor, "soft camel (2026-12-23)").toBe("#b38b58");
  expect(fit.chambrayColor, "muted slate-chambray").toBe("#8297ab");
  expect(fit.oatColor, "the oat sleeping pillow stays").toBe("#e8dfcf");
  expect(fit.weaveOwn, "the sage and lumbar weaves are their own cloth").toBe(true);
  // Test the outer bearing points as well as the middle of each loaded edge.
  for (const depths of [fit.sageSeatMm, fit.mustardSeatMm]) {
    expect(depths).toHaveLength(11);
    for (const depth of depths) {
      expect(depth).toBeGreaterThanOrEqual(4);
      expect(depth).toBeLessThanOrEqual(16);
    }
  }
  // Bottoms press 4–16 mm into the duvet. The foot runner stays in that range too.
  for (const [key, mm] of [["sageEmbedMm", 11.6], ["mustardEmbedMm", 12.5], ["sleepEmbedMm", 10.2], ["throwEmbedMm", 8]]) {
    expect(fit[key], key).toBeGreaterThanOrEqual(4);
    expect(fit[key], key).toBeLessThanOrEqual(16);
    expect(fit[key], key).toBeCloseTo(mm, 1);
  }
  // Backs rest on the layer behind them: a few millimetres in, not a deep clip.
  for (const [key, mm] of [["mustardBackPressMm", 6.2], ["sageBackPressMm", 2.6]]) {
    expect(fit[key], key).toBeGreaterThanOrEqual(0);
    expect(fit[key], key).toBeLessThanOrEqual(8);
    expect(fit[key], key).toBeCloseTo(mm, 1);
  }
  expect(fit.mustardSleepGapMm).toBeCloseTo(142.9, 1);
  expect(fit.sageSleepGapMm).toBeCloseTo(8, 1);
  // Sage leans back about 19° and yaws 8–12° so it reads casual against the left sleeping pillow.
  expect(fit.sageLeanDeg).toBeGreaterThanOrEqual(15);
  expect(fit.sageLeanDeg).toBeLessThanOrEqual(22);
  expect(fit.sageLeanDeg).toBeCloseTo(19, 1);
  expect(fit.mustardLeanDeg).toBeGreaterThanOrEqual(15);
  expect(fit.mustardLeanDeg).toBeLessThanOrEqual(22);
  expect(fit.mustardLeanDeg).toBeCloseTo(20.1, 1);
  expect(fit.sageYawDeg).toBeGreaterThanOrEqual(8);
  expect(fit.sageYawDeg).toBeLessThanOrEqual(12);
  expect(fit.sageYawDeg).toBeCloseTo(10, 1);
  expect(fit.mustardTiltDeg).toBeCloseTo(-5.2, 1);
  expect(fit.sageTiltDeg).toBeCloseTo(10, 1);
  // The duvet itself stays off the mattress, frame, headboard and nightstand.
  expect(fit.duvetMattressMm).toBeCloseTo(1.9, 1);
  expect(fit.duvetMattressMm).toBeGreaterThan(0);
  expect(fit.duvetFrameMm).toBeCloseTo(51, 0);
  expect(fit.duvetFrameMm).toBeGreaterThan(0);
  expect(fit.duvetHeadMm).toBeCloseTo(300, 0);
  expect(fit.duvetHeadMm).toBeGreaterThan(0);
  expect(fit.duvetNightstandMm).toBeCloseTo(49.9, 1);
  expect(fit.duvetNightstandMm).toBeGreaterThan(0);
  // The throws stay clear of the mattress, frame, headboard and foot strip; piping does not z-fight.
  expect(fit.mattressClearanceMm).toBeCloseTo(55.3, 1);
  expect(fit.mattressClearanceMm).toBeGreaterThan(0);
  expect(fit.frameClearanceMm).toBeCloseTo(275.3, 1);
  expect(fit.frameClearanceMm).toBeGreaterThan(0);
  expect(fit.headboardClearanceMm).toBeCloseTo(403.5, 1);
  expect(fit.headboardClearanceMm).toBeGreaterThan(0);
  expect(fit.throwClearanceMm).toBeCloseTo(6.7, 1);
  expect(fit.throwClearanceMm).toBeGreaterThan(0);
  expect(fit.pipingClearanceMm).toBeCloseTo(91.8, 0);
  expect(fit.pipingClearanceMm).toBeGreaterThan(0);
  expect(fit.footStripClearanceMm).toBeCloseTo(1220.1, 0);
  expect(fit.footStripClearanceMm).toBeGreaterThan(0);
  expect(fit.sleepingClearanceMm).toBeCloseTo(8, 1);
  expect(fit.addedVertices).toBe(3696); // 2026-12-23: a finer grid for the knife-edge shape and its creases
  expect(fit.addedMeshes).toBe(2);
  const info = await page.evaluate(() => window.__bedroom.info());
  expect(info.vertices).toBeLessThanOrEqual(CAPS.vertices);
  expect(info.meshes).toBeLessThanOrEqual(CAPS.meshes);
});

test("the TV is a glossy dark glass when off and plays a film or the console home on request", async ({ page }) => {
  await enter(page);
  expect(await page.evaluate(() => window.__bedroom.tvState())).toMatchObject({ mode: "off", reflection: true });
  await page.locator('#swapGroups button[data-kind="tv"][data-choice="film"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "film");
  await page.locator('#swapGroups button[data-kind="tv"][data-choice="game"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "game");
  await page.locator('#swapGroups button[data-kind="tv"][data-choice="play"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "play");
  expect(await page.evaluate(() => window.__bedroom.tvState().glow)).toBe(true); // a lit screen lights its corner: a wall halo and a pool of light on the floor
  await page.locator('#swapGroups button[data-kind="tv"][data-choice="auto"]').click();
  await page.locator('#moodRow button[data-mood="weekend"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "film"); // "follow the mood": a film on the weekend mood
});

test("the late-night game mood puts a game on the TV, lights the console, and the TV goes dark again in daylight", async ({ page }) => {
  await enter(page);
  await page.locator('#moodRow button[data-mood="night"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "play");
  const night = await page.evaluate(() => window.__bedroom.tvState());
  expect(night.glow).toBe(true);
  expect(night.glowOpacity).toBeGreaterThan(.6); // the room is dark, so the screen glows at full strength
  await page.locator('#moodRow button[data-mood="series"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "film");
  await page.locator('#moodRow button[data-mood="focus"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "off");
  expect(await page.evaluate(() => window.__bedroom.tvState().glow)).toBe(false);
  await page.locator('#moodRow button[data-mood="weekend"]').click();
  await page.waitForFunction(() => window.__bedroom.tvState().mode === "film");
  expect(await page.evaluate(() => window.__bedroom.tvState().glowOpacity)).toBeLessThan(.4); // daylight washes the glow out
});

test("the desk screen keeps its far purple city night in every mood and changes only when the visitor swaps it", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.screenState().image === "city", null, { timeout: 60000 }); // the painted city has replaced its stand-in
  for (const mood of ["focus", "weekend", "golden", "night", "sunday", "series"]) {
    await page.evaluate((name) => window.__bedroom.setMood(name), mood);
    const state = await page.evaluate(() => window.__bedroom.screenState());
    expect(state, mood).toMatchObject({ choice: "city", image: "city" });
    expect(state.level, `${mood}: the screen is never dimmed by the mood`).toBeGreaterThanOrEqual(1);
  }
  await page.locator('#swapGroups button[data-kind="screen"][data-choice="calm"]').click();
  await page.waitForFunction(() => window.__bedroom.screenState().choice === "calm");
  expect(await page.evaluate(() => window.__bedroom.screenState().image)).toBe("other"); // only the visitor's own swap changes it
});

test("stand in the middle: the camera walks to the room's centre and the head turns a full circle; the wardrobe stands clear of the door and the switch", async ({ page }) => {
  await enter(page);
  const { wardrobe, room, door } = await page.evaluate(() => window.__bedroom.info());
  expect(wardrobe.max[2]).toBeLessThan(room.d / 2 + .01); expect(wardrobe.min[2]).toBeGreaterThan(room.d / 2 - .7); // against the south wall, at most 70 cm deep
  expect(wardrobe.min[0]).toBeGreaterThan(door.x + door.w / 2 + .1); expect(wardrobe.max[0]).toBeLessThan(room.w / 2 - .1); // clear of the door and of the east wall
  expect(wardrobe.min[0]).toBeGreaterThan(-.45); // the light switch plate (x = -0.54) stays free
  await toCorner(page); // the room opens in the middle, so walk to the corner and back
  await page.locator('#viewRow button[data-look="center"]').click();
  await page.waitForFunction(() => window.__bedroom.info().centred && window.__bedroom.camera.position.y < 1.7, null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const cam = await page.evaluate(() => window.__bedroom.camera.position.toArray());
  expect(cam[1]).toBeGreaterThan(1.4); expect(cam[1]).toBeLessThan(1.7); // eye height
  expect(Math.abs(cam[0])).toBeLessThan(.6); expect(Math.abs(cam[2])).toBeLessThan(.6); // in the middle, not in a corner
  const yaw0 = await page.evaluate(() => window.__bedroom.controls.look.yaw);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) window.__bedroom.controls.turn(Math.PI / 4, 0); }); // one full circle
  const yaw1 = await page.evaluate(() => window.__bedroom.controls.look.yaw);
  expect(yaw1 - yaw0).toBeGreaterThan(Math.PI * 2 - .01); // no stop along the way
  await page.locator('#viewRow button[data-look="work"]').click(); // and back to the corner
  await page.waitForFunction(() => !window.__bedroom.info().centred && window.__bedroom.camera.position.y > 1.95, null, { timeout: 8000 });
});

test("the linen curtains never cover the house plaque", async ({ page }) => {
  await enter(page);
  await page.locator('#swapGroups button[data-kind="window"][data-choice="linen"]').click();
  await page.waitForFunction(() => window.__bedroom.info().curtains === true);
  const { curtainPanels, plaque, work, vertices } = await page.evaluate(() => window.__bedroom.info());
  expect(curtainPanels.length).toBe(2);
  expect(vertices).toBeLessThanOrEqual(CAPS.vertices);
  for (const c of curtainPanels) {
    expect(c.min[0] > plaque.max[0] || c.max[0] < plaque.min[0], "curtain x-range clear of the plaque").toBe(true);
    expect(c.vertices).toBe(455); // same 35 × 13 grid per panel; no added vertices
    expect(c.min[1]).toBeGreaterThan(.93); // rippled sill-length hem
    expect(c.min[2]).toBeGreaterThan(-2.415); // no contact with the roller bar in any mood
    expect(c.max[1]).toBeCloseTo(2.39, 3); // seats 2 mm into the rod
    expect(c.max[1]).toBeLessThan(2.4); // top edge stays below the ceiling and rod area
    expect(c.max[0] <= work.desk.min[0] || c.min[0] >= work.desk.max[0], "curtain panel clear of the desk in x").toBe(true);
  }
});

test("the linen curtains do not pass through the record console, its speakers or the turntable (Paul 2026-11-17)", async ({ page }) => {
  await enter(page);
  await page.locator('#swapGroups button[data-kind="window"][data-choice="linen"]').click();
  await page.waitForFunction(() => window.__bedroom.info().curtains === true);
  const { curtainPanels, vinyl } = await page.evaluate(() => window.__bedroom.info());
  for (const c of curtainPanels) {
    const overlapsX = c.max[0] > vinyl.min[0] && c.min[0] < vinyl.max[0];
    if (overlapsX) expect(c.min[1], "a curtain over the record console hangs clear above its highest part").toBeGreaterThanOrEqual(vinyl.max[1] + 0.03);
  }
});

test("two prints hang on the wall behind the sofa, over its length and above its back; the bed's head has two channels, none reaching the window sill", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.info().wallArt, null, { timeout: 30000 });
  const { wallArt, lounge, room, window: win } = await page.evaluate(() => window.__bedroom.info());
  expect(wallArt.max[0]).toBeLessThan(room.w / 2); expect(wallArt.min[0]).toBeGreaterThan(room.w / 2 - .05); // flat on the east wall
  expect(wallArt.min[1]).toBeGreaterThan(lounge.sofa.max[1] + .2); expect(wallArt.max[1]).toBeLessThan(room.h - .3); // above the sofa back, under the ceiling
  expect(wallArt.min[2]).toBeGreaterThan(lounge.sofa.min[2] - .15); expect(wallArt.max[2]).toBeLessThan(lounge.sofa.max[2] + .25); // over the sofa, a little wider than its 1.6 m (the Brooklyn picture is 1.84 m, wider than the three posters)
  const { headboardTop } = await page.evaluate(() => window.__bedroom.info());
  expect(headboardTop).toBeLessThan(win.sill - .05); // the sill sticks out of the wall beside the bed: nothing of the headboard may reach it
});

test("the centred south-wall view keeps the door and its robot in frame", async ({ page }) => {
  for (const width of [1440, 390]) {
    await enter(page, { width });
    await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
    await page.evaluate(() => window.__bedroom.controls.turn(Math.PI, 0));
    const frame = await page.evaluate(() => ({ door: window.__bedroom.doorState().ndc, robot: window.__bedroom.robotState().ndc }));
    for (const item of [frame.door, frame.robot]) {
      expect(Math.abs(item.x), "centered horizontally").toBeLessThan(.6);
      expect(Math.abs(item.y), "centered vertically").toBeLessThan(.65);
      expect(item.z, "visible in front of the camera").toBeLessThan(1);
    }
    if (ARRIVAL_QA) {
      const fs = await import("node:fs/promises");
      await fs.mkdir(ARRIVAL_QA, { recursive: true });
      await page.locator("#stage").screenshot({ path: `${ARRIVAL_QA}/room02-south-door-${width}.png` });
    }
  }
});

test("tap the door-side robot: it hops, turns to look at you and settles back where it was", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); }); // face the new robot at the south door
  const r0 = await page.evaluate(() => window.__bedroom.robotState());
  expect(Math.abs(r0.ndc.x)).toBeLessThan(.95); expect(r0.ndc.z).toBeLessThan(1); // in the opening view
  await page.locator("#robotHitTarget").click();
  await page.waitForFunction(() => window.__bedroom.robotState().hopping, null, { timeout: 3000 });
  await page.waitForFunction(() => !window.__bedroom.robotState().hopping, null, { timeout: 5000 });
  const r1 = await page.evaluate(() => window.__bedroom.robotState());
  expect(r1.y).toBeCloseTo(r0.y, 5); expect(r1.yaw).toBeCloseTo(r0.yaw, 5); // back home
});

test("Room 02 return door, robot hint, and cancellable countdown", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await expect(page.locator("#portalRow")).toBeVisible();
  const rb = await page.evaluate(() => ({ state: window.__bedroom.robotState(), path: window.__bedroom.info().portalPath }));
  expect(rb.state.position[0]).toBeLessThan(0); expect(rb.state.position[2]).toBeGreaterThan(1.2);
  expect(rb.path.missing).toEqual([]); expect(rb.path.hits).toEqual([]); expect(rb.path.matGap).toBeGreaterThan(0); expect(rb.path.clear).toBe(true);
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  await expect(page.locator("#robotBubble")).toContainText("這扇門通往其他房間");
  await expect(page.locator("#robotBubble")).toBeVisible();
});

test("Room 02 robot keeps the travel choice available at 2 seconds and cancels follow-me", async ({ page }) => {
  await enter(page, { width: 390 });
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  await page.locator("#robotHitTarget").click();
  await expect(page.locator("#robotBubble [data-travel-door-action]")).toBeVisible();
  await page.waitForTimeout(2000);
  expect(page.url()).toContain("/bedroom/");
  expect(await page.evaluate(() => window.__bedroom.robotState().pending)).toBe(true);
  const travelAction = page.locator("#robotBubble [data-travel-door-action]");
  await expect(travelAction).toBeVisible();
  await travelAction.click();
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
  expect(await page.evaluate(() => window.__bedroom.robotState().pending)).toBe(false);
  await page.waitForTimeout(700);
  await expect(page).toHaveURL(/bedroom\/?\?lang=zh$/);
});

test("Escape cancels Room 02 robot follow-me at 2 seconds", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  await page.locator("#robotHitTarget").click();
  await page.waitForFunction(() => window.__bedroom.robotState().pending, null, { timeout: 3000 });
  await page.waitForTimeout(2000);
  expect(await page.evaluate(() => window.__bedroom.robotState().pending)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#robotBubble")).toBeHidden();
  expect(await page.evaluate(() => window.__bedroom.robotState().pending)).toBe(false);
  await page.waitForTimeout(3000);
  await expect(page).toHaveURL(/bedroom\/?\?lang=zh$/);
  await expect(page.locator(".portal-fade")).toHaveCount(0);
});

test("Room 02 robot opens the shared room chooser after its 2.5 second delay", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  const state = await page.evaluate(() => ({ robot: window.__bedroom.robotState(), hit: (() => {const e=document.querySelector("#robotHitTarget"),r=e.getBoundingClientRect();return {hidden:e.hidden,left:e.style.left,top:e.style.top,rect:[r.x,r.y,r.width,r.height],display:getComputedStyle(e).display};})() }));
  expect(state.hit.hidden).toBe(false);
  const startedAt = await page.evaluate(() => performance.now());
  await page.locator("#robotHitTarget").click();
  await expect(page.locator("#robotBubble")).toContainText("我是這間套房的小幫手");
  await page.waitForFunction(() => window.__bedroom.robotState().pending, null, { timeout: 3000 });
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible({ timeout: 7000 });
  const elapsed = await page.evaluate((start) => performance.now() - start, startedAt);
  expect(elapsed).toBeGreaterThanOrEqual(2300);
  expect(elapsed).toBeLessThan(4500);
  expect(await page.evaluate(() => window.__bedroom.robotState().pending)).toBe(false);
  await expect(page).toHaveURL(/bedroom\/?\?lang=zh$/);
});

test("a 390px visitor can tap the door-side robot and cancel by tapping blank room space", async ({ page }) => {
  await enter(page, { width: 390 });
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  await expect(page.locator("#robotHitTarget")).toBeVisible();
  await page.locator("#robotHitTarget").click();
  await page.waitForFunction(() => window.__bedroom.robotState().pending, null, { timeout: 3000 });
  const stage=await page.locator("#stage canvas").boundingBox();
  await page.mouse.click(stage.x+12,stage.y+12);
  await expect(page.locator("#robotBubble")).toBeHidden();
  await expect(page).toHaveURL(/bedroom\/?\?lang=zh$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true);
});

test("choosing Room 01 starts a cancellable door animation before its fade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enter(page);
  await page.locator("#portalBtn").click();
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
  await chooseRoom01(page);
  await page.waitForFunction(() => window.__bedroom.doorState().open, null, { timeout: 5000 });
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => window.__bedroom.doorState())).toMatchObject({ open: false, active: false, fading: false });
  await expect(page.locator(".portal-fade")).toHaveCount(0);
  await expect(page).toHaveURL(/bedroom\/?\?lang=zh$/);
});

test("390px reduced-motion visitors can tap the door itself to return", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page, { width: 390 });
  await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
  const door = await page.evaluate(() => window.__bedroom.doorState().ndc);
  const box = await page.locator("#stage canvas").boundingBox();
  await page.mouse.click(box.x+(door.x+1)*box.width/2,box.y+(1-door.y)*box.height/2);
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
  await chooseRoom01(page);
  await page.waitForURL(/from=room02/, { timeout: 10000 });
});

test("reduced motion opens the room chooser from the door button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page);
  await page.locator("#portalBtn").click();
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
  await chooseRoom01(page);
  await page.waitForURL(/from=room02/, { timeout: 10000 });
});

test("arriving through Room 01's door lands in golden hour", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&from=room01`);
  await page.waitForFunction(() => window.__bedroom && window.__bedroom.info().mood === "golden", null, { timeout: 60000 });
  await expect(page.locator('#moodRow button[data-mood="golden"]')).toHaveAttribute("aria-pressed", "true");
});

test("the Room 02 door button returns to Room 01 and Room 01 opens normally from the return URL", async ({ page }) => {
  const errors=[]; page.on("pageerror",e=>errors.push(String(e))); page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await enter(page);
  await page.locator("#portalBtn").click();
  await expect(page.getByRole("dialog", { name: "要去哪？" })).toBeVisible();
  await chooseRoom01(page);
  await page.waitForURL(/from=room02/, { timeout: 12000 });
  await page.waitForFunction(() => window.__room, null, { timeout: 90000 });
  expect(errors).toEqual([]);
  await expect(page.locator("#poster")).toBeHidden();
  await expect(page.locator("#status")).toBeHidden();
});

test("the return portal label follows the selected language", async ({ page }) => {
  await enter(page);
  await expect(page.locator("#portalBtn")).toHaveText("看看其他房間");
  await page.locator("#lang").click();
  await expect(page.locator("#portalBtn")).toHaveText("Explore other rooms");
});

test("the page switches between Chinese and English", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await expect(page.locator(".mark")).toContainText("ROOMVERSE 3D");
  await expect(page).toHaveTitle(/ROOMVERSE 3D｜空間幻境/);
  await expect(page.locator("#roomNo")).toHaveText("Room 02 · Brooklyn Studio");
  await expect(page.locator("#title")).toHaveText("Room 02｜Brooklyn Studio");
  await expect(page.locator("#size")).toHaveCount(0);
  await page.locator("#lang").click();
  await expect(page.locator("#roomNo")).toHaveText("Room 02 · Brooklyn Studio");
  await expect(page.locator("#title")).toHaveText("Room 02 · Brooklyn Studio");
  await expect(page).toHaveTitle("ROOMVERSE 3D · Room 02 Brooklyn Studio");
  await expect(page.locator("#lead")).toContainText("Switch between six moods");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("Room 02 door portal review frames (set ROOMVERSE_DOOR_QA=1)", async ({ page }) => {
  test.skip(process.env.ROOMVERSE_DOOR_QA !== "1", "only when collecting door portal review frames");
  const fs = await import("node:fs/promises");
  const out = "docs/qa/room02-door-back"; await fs.mkdir(out, { recursive: true });
  for (const width of [1440, 390]) for (const mood of ["focus", "night"]) {
    await enter(page, { width });
    if (mood === "night") { await page.evaluate(() => window.__bedroom.setMood("night")); await page.waitForTimeout(250); }
    await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
    await page.evaluate(() => { window.__bedroom.controls.turn(Math.PI, 0); window.__bedroom.controls.turn(0, 0); });
    // Slow only the captured transition so PNG encoding cannot skip the requested review states.
    await page.evaluate(() => {
      const rawNow = performance.now.bind(performance);
      const originalFrame = window.requestAnimationFrame.bind(window);
      const origin = rawNow();
      const scaled = (time) => origin + (time - origin) * .07;
      Object.defineProperty(performance, "now", { configurable: true, value: () => scaled(rawNow()) });
      window.requestAnimationFrame = (callback) => originalFrame((time) => callback(scaled(time)));
    });
    await page.evaluate(() => window.__bedroom.leaveToRoom01({ destinationUrl: new URL("../?lang=zh&from=room02", location.href).href }));
    const suffix = `${mood}-${width}`;
    await page.waitForFunction(() => Math.abs(window.__bedroom.doorState().angle) > .25, null, { timeout: 30000 });
    await page.locator("#stage").screenshot({ path: `${out}/opening-${suffix}.png` });
    await page.waitForFunction(() => Math.abs(window.__bedroom.doorState().angle) > 1.1, null, { timeout: 30000 });
    await page.locator("#stage").screenshot({ path: `${out}/glow-${suffix}.png` });
    await page.waitForFunction(() => window.__bedroom.doorState().elapsed > 2150, null, { timeout: 30000 });
    await page.locator("#stage").screenshot({ path: `${out}/pre-fade-${suffix}.png` });
    await page.evaluate(() => window.__bedroom.closePortal(true));
    await page.goto(`${PAGE}?lang=zh`);
  }
});

test("QA screenshots (set ROOMVERSE_QA=1)", async ({ page }) => {
  test.skip(!QA, "only when collecting QA images");
  for (const width of [1440, 390]) {
    await enter(page, { width });
    await page.waitForTimeout(600);
    await page.locator("#stage").screenshot({ path: `${QA}/focus-${width}.png` });
    await page.waitForTimeout(400); await page.screenshot({ path: `${QA}/page-${width}.png`, fullPage: true });
    for (const look of ["tv", "bed", "work"]) {
      await page.locator(`#viewRow button[data-look="${look}"]`).click(); await page.waitForTimeout(900);
      await page.locator("#stage").screenshot({ path: `${QA}/look-${look}-${width}.png` });
    }
    for (const mood of ["weekend", "night", "sunday"]) {
      await page.locator(`#moodRow button[data-mood="${mood}"]`).click();
      await page.waitForFunction((m) => window.__bedroom.info().mood === m && window.__bedroom.windowArt().loaded, mood);
      await page.waitForTimeout(300);
      await page.locator("#stage").screenshot({ path: `${QA}/${mood}-${width}.png` });
    }
    await page.locator("#moods").screenshot({ path: `${QA}/mood-buttons-${width}.png` });
    await page.locator('#moodRow button[data-mood="focus"]').click();
    await page.evaluate(() => { document.getElementById("swaps").open = true; });
    for (const [kind, v] of [["posters", "A"], ["wall", "terracotta"], ["rug", "oak"], ["window", "linen"], ["bedding", "clay"], ["led", "cyan"], ["desktop", "coffee"], ["screen", "grid"], ["sofa", "terracotta"], ["shelf", "airy"]]) await page.locator(`#swapGroups button[data-kind="${kind}"][data-choice="${v}"]`).click();
    await page.waitForFunction(() => window.__bedroom.info().choices.posters === "A");
    await page.waitForTimeout(300);
    await page.locator("#stage").screenshot({ path: `${QA}/swapped-${width}.png` });
    await page.evaluate(() => window.__bedroom.controls.turn(-.45, .05)); // look right, at the bed wall
    await page.locator("#stage").screenshot({ path: `${QA}/bed-wall-${width}.png` });
    await page.evaluate(() => { document.getElementById("swaps").open = true; });
    await page.locator("#swaps").screenshot({ path: `${QA}/swap-buttons-${width}.png` });
  }
});

test.describe("hi-dpi screens", () => {
  test.use({ deviceScaleFactor: 2.5 });
  for (const width of [1440, 390]) {
    test(`the canvas fits its box and renders at the screen's sharpness, not cropped and half-sharp (${width})`, async ({ page }) => {
      await enter(page, { width });
      const m = await page.evaluate(() => { const c = document.querySelector("#stage canvas"), r = c.getBoundingClientRect(), s = document.getElementById("stage").getBoundingClientRect(); return { cssW: r.width, cssH: r.height, stageW: s.width, stageH: s.height, bufW: c.width }; });
      expect(Math.abs(m.cssW - m.stageW)).toBeLessThan(1.5); expect(Math.abs(m.cssH - m.stageH)).toBeLessThan(1.5); // the same size as its box
      expect(m.bufW).toBeGreaterThan(m.cssW * 1.4); // and more buffer pixels than CSS pixels
    });
  }
});

test("Room 02 opens in golden hour when entered from the home cover; a direct visit keeps the focus day", async ({ page }) => {
  for (const [query, expected] of [["from=home", "golden"], ["", "focus"]]) {
    await page.goto(`${PAGE}?lang=zh${query ? `&${query}` : ""}`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__bedroom);
    await expect(page.locator(`#moodRow button[data-mood="${expected}"]`), query || "direct visit").toHaveAttribute("aria-pressed", "true");
  }
});

test("bedside pocket set sits on the nightstand, stays inside the prop budget, and the charge puck changes with the mood", async ({ page }) => {
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded && window.__bedroom.info().bedsidePocket.mugLoaded, null, { timeout: 30000 });
  let previous = -1, stable = 0;
  while (stable < 3) {
    const vertices = await page.evaluate(() => window.__bedroom.info().vertices);
    stable = vertices === previous ? stable + 1 : 0;
    previous = vertices;
    await page.waitForTimeout(200);
  }
  const info = await page.evaluate(() => { window.__bedroom.render(); return window.__bedroom.info(); });
  const pocket = info.bedsidePocket;
  expect(pocket.names).toEqual(["glasses-case", "cable-coil", "charge-puck"]);
  expect(pocket.names.length).toBeGreaterThanOrEqual(3);
  expect(pocket.names.length).toBeLessThanOrEqual(5);
  expect(pocket.meshNames).toEqual(["bedside-pocket-set", "bedside-pocket-puck"]);
  expect(pocket.meshes).toBeLessThanOrEqual(3);
  expect(pocket.vertices).toBeLessThanOrEqual(1500);
  // Old snapshot 58,794 / 321 is stale after the speaker pair and room-detail merges; current settled main is 61,326 / 324 before the pocket set.
  // 2026-11-05: re-measured after the premium turntable and printed record wall (#730) and later merges: 64,291 / 312 settled (was 61,903 / 327).
  expect(info.vertices - pocket.vertices).toBeLessThanOrEqual(LEDGER.sceneWithoutPocket.vertices + LEDGER.headroom.vertices);
  expect(info.meshes - pocket.meshes).toBeLessThanOrEqual(LEDGER.sceneWithoutPocket.meshes + LEDGER.headroom.meshes);
  expect(info.drawCalls).toBeLessThanOrEqual(CAPS.desktopCalls);
  for (const row of pocket.fit) {
    expect(row.minGapMm, row.name).toBeGreaterThanOrEqual(-3);
    expect(row.maxGapMm, row.name).toBeLessThanOrEqual(1);
  }
  const tableParts = pocket.fit.filter((row) => row.support === "bedside-top");
  expect(tableParts.map((row) => row.name)).toEqual(["glasses-case", "cable-coil", "cable-lead", "charge-puck"]);
  expect(pocket.pieces["glasses-case"]).toEqual({ w: .062, h: .035, d: .155 });
  expect(pocket.fit.filter(row => row.support === "desk-top").map(row => row.name)).toEqual(["matchbox", "vitamin-white", "vitamin-orange"]);
  for (const row of pocket.clearance) {
    expect(row.gapMm, `${row.piece} vs ${row.obstacle}`).toBeGreaterThan(0);
    if (/^glasses/.test(row.piece) && (row.obstacle === "lamp-base" || row.obstacle === "bedside-mug")) expect(row.gapMm, `${row.piece} vs ${row.obstacle}`).toBeGreaterThanOrEqual(15);
  }
  expect(pocket.clearance.some((row) => row.obstacle === "bedside-mug")).toBe(true);
  expect(pocket.clearance.some((row) => row.obstacle === "lamp-base")).toBe(true);
  expect(pocket.glow).toBeLessThan(0.2);
  await page.evaluate(() => window.__bedroom.setMood("weekend"));
  const weekend = await page.evaluate(() => window.__bedroom.info().bedsidePocket.glow);
  await page.evaluate(() => window.__bedroom.setMood("night"));
  const night = await page.evaluate(() => window.__bedroom.info().bedsidePocket.glow);
  await page.evaluate(() => window.__bedroom.setMood("focus"));
  const focus = await page.evaluate(() => window.__bedroom.info().bedsidePocket.glow);
  expect(weekend).toBeGreaterThan(focus + 0.5);
  expect(night).toBeGreaterThan(focus + 0.5);
  expect(night).not.toBe(weekend);
  const after = await page.evaluate(() => window.__bedroom.info());
  expect(after.vertices).toBe(info.vertices);
  expect(after.meshes).toBe(info.meshes);
  expect(after.lights).toBe(10);
});

test("the bed-wall triptych loads San Francisco, New York, and Brooklyn prints without changing scene geometry", async ({ page }) => {
  const cityResponses = new Map();
  page.on("response", (response) => {
    const match = response.url().match(/room02-city-(san-francisco|new-york|brooklyn)-v1\.webp/);
    if (match) cityResponses.set(match[1], response.status());
  });
  await enter(page);
  await page.waitForFunction(() => window.__bedroom.robotState().loaded, null, { timeout: 30000 });
  await expect.poll(() => cityResponses.size).toBe(3);
  const room = await page.evaluate(() => window.__bedroom.info());
  expect([...cityResponses.entries()].sort()).toEqual([["brooklyn", 200], ["new-york", 200], ["san-francisco", 200]]);
  expect(room).toMatchObject({ mood: "focus" });
  expect(room.vertices).toBeLessThanOrEqual(CAPS.vertices); expect(room.meshes).toBeLessThanOrEqual(CAPS.meshes); // image loading leaves geometry unchanged
});

test("the sofa carries no throw and the room stays inside its vertex ceiling", async ({ page }) => {
  await enter(page);
  const info = await page.evaluate(() => window.__bedroom.info());
  expect(info.sofaThrow, "the throw was removed (Paul 2026-11-01)").toBeUndefined();
  expect(info.vertices, "the room stays under its geometry ceiling").toBeLessThanOrEqual(CAPS.vertices);
});

for (const width of [1440, 390]) {
  test(`Room 02 olive commuter with folded bowl clears the chair and rug at ${width}px`, async ({ page }) => {
    await enter(page, { width });
    await page.waitForFunction(() => window.__bedroom.travelBagInfo());
    const fit = await page.evaluate(() => window.__bedroom.travelBagInfo());
    expect(fit.colour).toBe("olive");
    expect(fit.bowlDiameterMm).toBeCloseTo(160, 1);
    expect(fit.heightMm).toBeCloseTo(460, 0);
    expect(Math.abs(fit.floorGapMm)).toBeLessThan(1);
    expect(fit.rugGapMm).toBeGreaterThan(20);
    expect(fit.chairGapMm).toBeGreaterThan(20);
  });
}

test("the vinyl corner keeps all 32 records in one draw call and its deck glows at night", async ({ page }) => {
  await enter(page);
  const day = await page.evaluate(() => window.__bedroom.vinyl());
  expect(day.sleeves.total, "all four cubbies keep their records").toBe(32);
  expect(day.sleeves.meshes, "the 32 spines merge into one mesh").toBe(1);
  expect(day.sleeves.feet).toHaveLength(32);
  for (const bottom of day.sleeves.feet) expect(bottom).toBeCloseTo(.145, 4);
  expect(day.turntable.parts.length, "plinth, top plate, platter, record, tonearm, LED and its glow").toBe(7);
  expect(day.turntable.platterRadiusMm, "the aluminium platter is wider than the record, so its rim shows").toBeGreaterThan(day.turntable.recordRadiusMm);
  expect(day.turntable.recordRadiusMm).toBe(148);
  expect(Math.abs(day.turntable.onConsoleTopMm), "the deck sits on the 50 cm console top").toBeLessThanOrEqual(1);
  expect(day.contact, "a soft footprint grounds the deck on the console").toBe(true);
  expect(day.footprints.slice().sort(), "the original contacts and both cushions share one mesh").toEqual([
    "bed", "desk", "chair", "vinyl-corner", "sofa", "tv-unit", "bookshelf", "floor-plant", "turntable", "diamond-seat", "lumbar-seat", "travel-bag", "left-flip-flop", "right-flip-flop",
  ].sort());
  await page.evaluate(() => window.__bedroom.setMood("night"));
  await page.waitForFunction(() => window.__bedroom.info().mood === "night");
  const night = await page.evaluate(() => window.__bedroom.vinyl());
  expect(night.led.emissive, "the power lamp lights up at night").toBeGreaterThanOrEqual(day.led.emissive * 8);
  expect(night.led.emissive).toBeGreaterThan(2);
  expect(night.led.glow, "and throws a small warm pool on the plinth").toBeGreaterThan(day.led.glow * 5);
  const info = await page.evaluate(() => window.__bedroom.info());
  expect(info.vertices, "the room stays under the relaxed geometry ceiling").toBeLessThanOrEqual(CAPS.vertices);
});

test("Room 02 the record player by the window plays side A on a real piano when tapped, goes to the next piece on every tap round the ten, and stops when the needle is tapped", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/prototype/roomverse-3d/bedroom/?lang=zh");
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__bedroom, null, { timeout: 60000 }); await page.waitForTimeout(3500);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.vinylPoint())).front, { timeout: 20000 }).toBe(true);
  const spot = await page.evaluate(() => window.__bedroom.vinylPoint());
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).playing, { timeout: 8000, message: "a tap on the record corner starts the music" }).toBe(true);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).piano, { timeout: 20000, message: "the real piano samples load" }).toBe(true);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).notes, { timeout: 12000 }).toBeGreaterThan(12);
  await expect(page.locator("#propStory")).toContainText("布魯克林窗台");
  expect((await page.evaluate(() => window.__bedroom.recordState())).side, "the first tap plays side A").toBe(0);
  await page.waitForTimeout(1500);
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).side, { timeout: 8000, message: "the next tap flips the record to side B" }).toBe(1);
  expect((await page.evaluate(() => window.__bedroom.recordState())).playing, "side B is playing, not stopped").toBe(true);
  expect((await page.evaluate(() => window.__bedroom.recordState())).title).toBe("防火梯的雨");
  await expect(page.locator("#propStory")).toContainText("防火梯的雨");
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).notes, { timeout: 15000, message: "side B plays notes" }).toBeGreaterThan(12);
  await page.waitForTimeout(1500);
  for (const [side, title] of [[2, "追劇夜"], [3, "夜戰"], [6, "雨霽首班車"], [7, "留燈的人"], [4, "早安咖啡"], [5, "金色潮汐"], [8, "海灣傍晚的窗"], [9, "初燈時分"], [10, "星空下的禱告"], [0, "布魯克林窗台"]]) { // taps round the eleven pieces and back to the first
    await page.mouse.click(spot.x, spot.y);
    await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).side, { timeout: 8000, message: "every tap goes to the next piece" }).toBe(side);
    expect((await page.evaluate(() => window.__bedroom.recordState())).title).toBe(title);
    if (side === 6 || side === 7 || side === 8 || side === 9 || side === 10) {
      await expect.poll(() => page.evaluate(() => window.__bedroom.recordState().currentTime), { timeout: 15000 }).toBeGreaterThan(.15);
      await expect(page.locator("#propStory")).toContainText(title);
    }
    expect((await page.evaluate(() => window.__bedroom.recordState())).playing, "it never stops by itself").toBe(true);
    await page.waitForTimeout(800);
  }
  await page.locator('#viewRow button[data-look="record"]').click(); await page.waitForTimeout(1700); // the record look brings the needle close
  const needle = await page.evaluate(() => window.__bedroom.tonearmPoint());
  expect(needle.front, "the needle end is in the picture").toBe(true);
  await page.mouse.click(needle.x, needle.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).playing, { message: "a tap on the needle stops the record" }).toBe(false);
  await expect(page.locator("#propStory")).toContainText("唱針");
  expect(errors).toEqual([]);
});

test("Room 02 a glowing ring and a hint line point visitors to the record player until they start the music", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/prototype/roomverse-3d/bedroom/?lang=zh");
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__bedroom, null, { timeout: 60000 });
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.vinylPoint())).front, { timeout: 20000 }).toBe(true);
  await expect(page.locator("#vinylRing"), "the ring marks the record player after a few seconds").toBeVisible({ timeout: 20000 });
  await expect(page.locator("#propStory"), "and the hint line says where to tap").toContainText("唱片機", { timeout: 20000 });
  const ring = await page.locator("#vinylRing").boundingBox(), spot = await page.evaluate(() => window.__bedroom.vinylPoint());
  expect(Math.abs(ring.x + ring.width / 2 - spot.x) < 80 && Math.abs(ring.y + ring.height / 2 - spot.y) < 80, "the ring sits on the turntable").toBe(true);
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).playing, { timeout: 8000 }).toBe(true);
  await expect(page.locator("#vinylRing"), "the ring goes away once the music has been started").toBeHidden();
  expect((await page.evaluate(() => window.__bedroom.vinylRing())).found).toBe(true);
  await page.evaluate(() => window.__bedroom.stopRecord());
  expect(errors).toEqual([]);
});

for (const width of [1440, 390]) {
  test(`${width}: the Sofa corner look walks to the middle and shows the sofa, its stone table with the mug, and the slippers on the rug`, async ({ page }) => {
    await enter(page, { width });
    await page.locator('#viewRow button[data-look="sofa"]').click();
    await expect(page.locator('#viewRow button[data-look="sofa"]')).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1900); // the room already opens in the middle, so the glide (1.1 s) is the only thing to wait for
    const v = await page.evaluate(() => window.__bedroom.inView(["sofa", "sofa-stone-table", "sofa-table-mug", "sofa-rug-slippers"]));
    for (const n of ["sofa", "sofa-stone-table", "sofa-table-mug", "sofa-rug-slippers"]) {
      expect(v[n], n + " is found").toBeTruthy();
      expect(v[n].z, n + " is in front of the camera").toBeLessThan(1);
      expect(Math.abs(v[n].x), n + " is inside the picture sideways").toBeLessThan(.95);
      expect(Math.abs(v[n].y), n + " is inside the picture vertically").toBeLessThan(.95);
    }
    await page.locator('#viewRow button[data-look="tv"]').click(); // any other look walks back out
    await page.waitForFunction(() => window.__bedroom.info().centred === false, null, { timeout: 8000 });
  });
}

test("Room 02 late-night game: the record starts with the 夜戰 EDM loop in the game mood and the next tap goes on to the next piece", async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/prototype/roomverse-3d/bedroom/?lang=zh");
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__bedroom, null, { timeout: 60000 }); await page.waitForTimeout(3500);
  await page.evaluate(() => window.__bedroom.setMood("night"));
  await page.waitForTimeout(1500);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.vinylPoint())).front, { timeout: 20000 }).toBe(true);
  const spot = await page.evaluate(() => window.__bedroom.vinylPoint());
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).playing, { timeout: 8000, message: "a tap in the late-night game mood starts the game piece" }).toBe(true);
  const state = await page.evaluate(() => window.__bedroom.recordState());
  expect(state.game, "it is the game piece").toBe(true);
  expect(state.side).toBe(3);
  expect(state.title).toBe("夜戰");
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).notes, { timeout: 12000, message: "it plays notes without needing any sample" }).toBeGreaterThan(40);
  await expect(page.locator("#propStory")).toContainText("夜戰");
  await page.waitForTimeout(1500);
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__bedroom.recordState())).side, { timeout: 8000, message: "the second tap goes to the next piece, First Train After Rain" }).toBe(6);
  await page.evaluate(() => window.__bedroom.stopRecord());
  expect(errors).toEqual([]);
});
