import { test, expect } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

const PAGE = "/prototype/roomverse-3d/cafe/";

async function open(page, width, lang = "zh", extra = "&hint=0") { // hint=0 keeps the record-player hint out of the other tests
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(`${PAGE}?lang=${lang}${extra}`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  await page.waitForFunction((vertices) => window.__room04.info().vertices === vertices, LEDGER.scene.vertices, { timeout: 60000 });
  return errors;
}

test("the Room 04 ledger is internally consistent", () => {
  const last = LEDGER.history[LEDGER.history.length - 1];
  expect(last.vertices, "the newest history line is the current scene").toBe(LEDGER.scene.vertices);
  expect(last.meshes).toBe(LEDGER.scene.meshes);
  expect(last.desktopCalls).toBe(LEDGER.openingDrawCalls.desktop);
  expect(last.phoneCalls).toBe(LEDGER.openingDrawCalls.phone);
  expect(LEDGER.scene.vertices).toBeLessThanOrEqual(LEDGER.caps.vertices);
  expect(LEDGER.scene.meshes).toBeLessThanOrEqual(LEDGER.caps.meshes);
});

test("Room 04 mood buttons stay fully on the first screen at 1440×900 and on a 390-wide phone", async ({ page }) => {
  test.setTimeout(180000);
  for (const [width, lang] of [[1440, "zh"], [390, "zh"], [1440, "en"], [390, "en"]]) {
    await open(page, width, lang);
    const layout = await page.evaluate(() => {
      const moods = document.querySelector("#moods")?.getBoundingClientRect();
      return {
        fullyVisible: Boolean(moods && moods.top >= 0 && moods.bottom + window.scrollY <= window.innerHeight - 1),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        bottom: moods ? moods.bottom + window.scrollY : null,
        vh: window.innerHeight,
      };
    });
    expect(layout.fullyVisible, `${lang} ${width}px: the mood bar should be on the first screen (bottom ${layout.bottom} / vh ${layout.vh})`).toBe(true);
    expect(layout.overflowX, `${lang} ${width}px: no horizontal page scroll`).toBe(false);
  }
});

for (const [width, key] of [[1440, "desktop"], [390, "phone"]]) {
  test(`Room 04 blockout opens at ${width}px inside its budget, with real sizes`, async ({ page }) => {
    const errors = await open(page, width);
    await page.waitForFunction(() => window.__room04.info().art.includes("room04-print-p8-steam.webp"));
    const info = await page.evaluate(() => window.__room04.info());
    expect(errors).toEqual([]);
    expect(info.title).toBe("Room 04｜Shanghai, Slowly");
    expect(info.mood).toBe("golden"); // the room opens at golden hour
    expect(info.vertices).toBe(LEDGER.scene.vertices);
    expect(info.meshes).toBe(LEDGER.scene.meshes);
    expect(info.drawCalls, `settled golden-hour draw calls at ${width}px`).toBe(LEDGER.openingDrawCalls[key]);
    expect(info.drawCalls).toBeLessThanOrEqual(LEDGER.caps[`${key}Calls`]);
    // A standing cafe counter, a 3:2 street window, and a robot whose upper half clears the counter.
    expect(info.counter.heightMm).toBe(1050);
    expect(info.window.widthMm / info.window.heightMm).toBeCloseTo(1.5, 5);
    expect(info.robot.aboveCounterMm).toBeGreaterThanOrEqual(350);
    expect(info.blockout).not.toContain("blockout-robot");
    expect(info.blockout).not.toContain("blockout-espresso-machine");
    await expect(page.locator("#stage canvas")).toHaveAttribute("aria-label", "Room 04 上海咖啡廳的 3D 房間");
    await expect(page.locator("#status")).toBeHidden();
  });
}

test("Room 04 shell: the painted textures load", async ({ page }) => {
  await open(page, 1440);
  await page.waitForFunction(() => window.__room04.info().art.length >= 8, null, { timeout: 60000 });
  const info = await page.evaluate(() => window.__room04.info());
  for (const file of ["room04-brick-red-v1.webp", "room04-brick-red-height-v1.webp", "room04-floor-herringbone.webp", "room04-window-xintiandi-golden-v1.webp", "room04-oak-panel-v1.webp", "room04-counter-stone-v1.webp", "room04-menu-board-a-v1.webp", "room04-menu-board-b-v1.webp"]) expect(info.art).toContain(file);
  expect(info.stage).toBe("section-10-robots");
});

test("Room 04 provisional chalk menus have priced items only on the blank boards", async ({ page }) => {
  await open(page, 1440);
  await page.waitForFunction(() => window.__room04.menuTextureKinds().every(Boolean));
  const menu = await page.evaluate(() => window.__room04.menuCopy);
  expect(menu.coffee.heading).toBe("Coffee");
  expect(menu.other.heading).toBe("Not coffee");
  expect([menu.coffee.headingZh, menu.other.headingZh]).toEqual(["咖啡", "其他饮品"]);
  for (const board of [menu.coffee, menu.other]) {
    expect(board.items.length).toBeGreaterThanOrEqual(6);
    expect(board.items.length).toBeLessThanOrEqual(8);
    for (const line of board.items) {
      expect(line).toMatch(/^.+ \d+元$/);
      expect(line, "English first, then a Simplified Chinese name").toMatch(/^[A-Za-z ]+ [一-鿿]+ \d+元$/);
      const price = Number(line.match(/(\d+)元$/)[1]);
      expect(price).toBeGreaterThanOrEqual(12);
      expect(price).toBeLessThanOrEqual(40);
    }
  }
  await page.evaluate(() => window.__room04.setLook("menu", "chalk"));
  await page.waitForFunction(() => window.__room04.menuTextureKinds().every((value) => value === false));
  await page.evaluate(() => window.__room04.setLook("menu", "board"));
  await page.waitForFunction(() => window.__room04.menuTextureKinds().every(Boolean));
});

test("Room 04 front door and side window use separate streets in all six moods", async ({ page }) => {
  await open(page, 1440);
  await page.waitForFunction(() => window.__room04.streetMaterials().front === "room04-street-corner-golden-v1.webp");
  const initial = await page.evaluate(() => ({ street: window.__room04.streetMaterials(), art: window.__room04.info().art }));
  expect(initial.street.separate).toBe(true);
  expect(initial.street.left).toBe("room04-window-xintiandi-golden-v1.webp");
  expect(initial.art.filter((file) => file.startsWith("room04-street-corner-"))).toEqual(["room04-street-corner-golden-v1.webp"]);
  for (const [mood, suffix] of [["morning", "morning"], ["noon", "morning"], ["golden", "golden"], ["rain", "rain"], ["closing", "night"], ["series", "night"]]) {
    await page.evaluate((value) => window.__room04.setMood(value), mood);
    await page.waitForFunction((value) => window.__room04.streetMaterials().front === `room04-street-corner-${value}-v1.webp`, suffix);
    const street = await page.evaluate(() => window.__room04.streetMaterials());
    expect(street.left).toBe(`room04-window-xintiandi-${suffix}-v1.webp`);
    expect(street.front).not.toBe(street.left);
  }
});

test("Room 04 moods: six buttons, each sets its look inside the draw-call budget, and the robot and the note answer taps", async ({ page }) => {
  const errors = await open(page, 1440);
  await expect(page.locator("#moods button")).toHaveCount(6);
  for (const mood of ["noon", "golden", "rain", "closing", "series", "morning"]) {
    await page.locator(`#moods button[data-mood="${mood}"]`).click();
    await expect(page.locator(`#moods button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
    const info = await page.evaluate(() => window.__room04.info());
    expect(info.mood).toBe(mood);
    expect(info.drawCalls, `${mood} draw calls`).toBeLessThanOrEqual(LEDGER.caps.desktopCalls);
  }
  await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1300); // the room opens in the middle (Paul, 2026-11-16); the counter is seen from the entry
  await expect(page.locator("#robotHit")).toBeVisible();
  await page.locator("#robotHit").click();
  await expect(page.locator("#bubble")).toBeVisible();
  await expect(page.locator("#bubble [data-line]")).toContainText("今天想喝點什麼");
  await page.locator("#bubble [data-close]").click();
  await expect(page.locator("#bubble")).toBeHidden();
  await expect(page.locator("#noteHit")).toBeVisible();
  await page.locator("#noteHit").click();
  await expect(page.locator("#bubble [data-line]")).toContainText("慢慢來");
  expect(errors).toEqual([]);
});

test("Room 04 Codex art: the clock hands show the real time, series night has one of three stills, and the prints load", async ({ page }) => {
  const errors = await open(page, 1440);
  await page.waitForFunction(() => window.__room04.info().art.length >= 12, null, { timeout: 60000 });
  const clock = await page.evaluate(() => window.__room04.clockTime());
  const now = new Date(), minute = now.getMinutes() + now.getSeconds() / 60;
  const diff = Math.abs(clock.minute - minute * 6); expect(Math.min(diff, 360 - diff), "minute hand within 12 degrees of the real time").toBeLessThan(12);
  // The mesh diet (2026-11-20): only the arrival clock is built at load; each other design is built the first time it is chosen.
  expect(await page.evaluate(() => Object.entries(window.__room04.clocks).filter(([, group]) => group.children.length > 0).map(([key]) => key)), "only the arrival clock is built at load").toEqual([await page.evaluate(() => window.__room04.lookDefaults.clock)]);
  for (const key of ["classic", "wood", "tech"]) { await page.evaluate((k) => window.__room04.setLook("clock", k), key); expect(await page.evaluate((k) => window.__room04.clocks[k].visible, key)).toBe(true); expect(await page.evaluate((k) => window.__room04.clocks[k].children.length, key), `${key} is built once chosen`).toBeGreaterThan(0); }
  await page.locator(`#moods button[data-mood="series"]`).click();
  const still = await page.evaluate(() => window.__room04.tvStill()); expect([0, 1, 2]).toContain(still);
  await page.waitForFunction(() => window.__room04.info().art.some((a) => a.startsWith("room04-tv-")), null, { timeout: 30000 });
  for (const file of ["room04-print-p1-plane-street.webp", "room04-print-p8-steam.webp"]) expect((await page.evaluate(() => window.__room04.info().art))).toContain(file);
  expect(await page.evaluate(() => window.__room04.look().gallery)).toBe("d");
  expect((await page.evaluate(() => window.__room04.info().art))).toContain("room04-print-river-evening-v1.webp");
  expect(errors).toEqual([]);
});

test("Room 04 switches language and keeps the choice in the address", async ({ page }) => {
  await open(page, 1440);
  await expect(page.locator("#subtitle")).toHaveText("上海·慢板");
  await page.locator("#lang").click();
  await expect(page.locator("#subtitle")).toHaveText("A cafe in Shanghai");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(new URL(page.url()).searchParams.get("lang")).toBe("en");
  await expect(page.locator("#otherRooms")).toHaveAttribute("href", "/prototype/roomverse-3d/?lang=en");
});

test("Room 04 can turn all the way round from the middle of the room, and the opening station (the middle) comes back exactly", async ({ page }) => {
  const errors = await open(page, 1440);
  const before = await page.evaluate(() => { const r = window.__room04; return { p: r.camera.position.toArray().map((v) => +v.toFixed(3)), fov: r.camera.fov }; });
  await page.locator("#centerView").click();
  await expect(page.locator("#centerView")).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => window.__room04.isCenter())).toBe(true);
  await page.waitForTimeout(1100);
  const seen = await page.evaluate(() => {
    const r = window.__room04, out = [];
    for (let i = 0; i < 8; i++) { r.centerLook(Math.PI / 4, 0); const d = r.camera.getWorldDirection(new r.camera.position.constructor()); out.push([+d.x.toFixed(2), +d.z.toFixed(2)]); }
    return out;
  });
  expect(new Set(seen.map((d) => d.join(","))).size, "eight different headings round the circle").toBe(8);
  await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1100);
  await page.locator('[data-view="middle"]').click(); await page.waitForTimeout(1100);
  const after =await page.evaluate(() => { const r = window.__room04; return { p: r.camera.position.toArray().map((v) => +v.toFixed(3)), fov: r.camera.fov, center: r.isCenter() }; });
  expect(after.center).toBe(true);
  expect(after.p).toEqual(before.p);
  expect(after.fov).toBe(before.fov);
  expect(errors).toEqual([]);
});

// Paul 2026-11-20 (from a game still): a light atmosphere: halos round the lamps, wall-wash glows round the sconces, a pool under the standing lamp and a vignette. Strongest in the closing mood,
// softer in the series and rain moods, and absent from the day moods (the arrival golden hour, morning and noon), so those keep their draw calls.
test("Room 04 light atmosphere: the evening moods draw the halos, the glows and the vignette; the day moods do not", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  const state = () => page.evaluate(() => {
    const rows = window.__room04.meshInventory().filter((r) => r.name === "lamp-halos" || r.name === "light-glow-decals");
    const stage = document.getElementById("stage");
    return { visible: rows.map((r) => r.matVisible), opacity: Math.max(...rows.map((r) => r.opacity)), vignette: Number(getComputedStyle(stage, "::after").opacity), count: rows.length, calls: window.__room04.info().drawCalls };
  });
  const golden = await state();
  expect(golden.count, "the halos and the glow decals exist").toBeGreaterThanOrEqual(4); // the lamps, the standing lamp and sconces, the decals, the television's cool halo
  expect(golden.visible.every((v) => v === false), "none is drawn in the arrival mood").toBe(true);
  expect(golden.vignette).toBe(0);
  await page.locator('[data-mood="closing"]').click();
  await expect.poll(async () => (await state()).vignette, { timeout: 5000 }).toBe(1);
  const closing = await state();
  expect(closing.visible.filter((v) => v === true).length, "the warm halos and the decals are drawn after closing (the television's cool halo only in the series mood)").toBeGreaterThanOrEqual(3);
  expect(closing.opacity).toBeGreaterThan(0.5);
  await page.locator('[data-mood="series"]').click();
  await expect.poll(async () => (await state()).vignette, { timeout: 5000, message: "series" }).toBe(1);
  await expect.poll(async () => (await state()).visible.every((v) => v === true), { timeout: 5000, message: "series draws all of it, with the television's cool halo" }).toBe(true);
  await page.locator('[data-mood="rain"]').click();
  await expect.poll(async () => (await state()).vignette, { timeout: 5000, message: "rain" }).toBeCloseTo(0.6, 1);
  await expect.poll(async () => (await state()).visible.every((v) => v === true), { timeout: 5000, message: "the television's halo goes off in the rain mood" }).toBe(false);
  expect((await state()).visible.filter((v) => v === true).length, "rain still draws the warm halos and the decals").toBeGreaterThanOrEqual(3);
  for (const mood of ["golden", "morning", "noon"]) { await page.locator(`[data-mood="${mood}"]`).click(); await expect.poll(async () => (await state()).vignette, { timeout: 5000, message: mood }).toBe(0); await expect.poll(async () => (await state()).visible.every((v) => v === false), { timeout: 5000, message: `${mood} draws none of it` }).toBe(true); }
  expect(errors).toEqual([]);
});

test("Room 04 mesh diet: the lamp set and the stool designs that are not on show are built when chosen, and only once", async ({ page }) => {
  const errors = await open(page, 1440);
  const built = (kind) => page.evaluate((k) => window.__room04.lazyBuilt()[k], kind);
  const defaults = await page.evaluate(() => window.__room04.lookDefaults);
  const onlyDefault = (counts, key) => Object.entries(counts).every(([name, n]) => (name === key ? n > 0 : n === 0));
  expect(onlyDefault(await built("lamps"), defaults.lamp), "only the arrival lamp set is built at load").toBe(true);
  expect(onlyDefault(await built("stools"), defaults.stool), "only the arrival stools are built at load").toBe(true);
  const before = await page.evaluate(() => window.__room04.lazyWeight());
  await page.evaluate(() => { window.__room04.setLook("lamp", "rings"); window.__room04.setLook("stool", "leather"); window.__room04.setLook("stool", "metal"); });
  const lamps = await built("lamps"), stools = await built("stools");
  expect(lamps.rings, "the other lamp set exists once chosen").toBeGreaterThan(0);
  expect(stools.leather).toBeGreaterThan(0); expect(stools.metal).toBeGreaterThan(0);
  const once = await page.evaluate(() => window.__room04.lazyWeight());
  expect(once.v, "choosing them built geometry").toBeGreaterThan(before.v);
  await page.evaluate((lamp) => { window.__room04.setLook("lamp", lamp); window.__room04.setLook("lamp", "rings"); window.__room04.setLook("stool", "leather"); }, defaults.lamp);
  expect(await page.evaluate(() => window.__room04.lazyWeight()), "choosing them again builds nothing more").toEqual(once);
  expect(errors).toEqual([]);
});

test("Room 04 looks: swaps change materials without changing the scene size, wallpapers load, and the random cafe button builds a new one", async ({ page }) => {
  const errors = await open(page, 1440);
  const base = await page.evaluate(() => { const i = window.__room04.info(); const lazy = window.__room04.lazyWeight(); return { v: i.vertices, m: i.meshes, d: i.drawCalls, look: i.look, lazyV: lazy.v, lazyM: lazy.m }; });
  expect(Object.keys(base.look).sort()).toEqual(["back", "brick", "ceiling", "chair", "clock", "counter", "floor", "gallery", "lamp", "lounge", "menu", "rug", "scarf", "stool", "wainscot", "wall", "wallpaper"]);
  const groups = await page.evaluate(() => window.__room04.lookGroups());
  expect(groups.wallpaper).toEqual(["none", "stripe", "botanical", "grasscloth", "sagewash", "planeleaf", "windowshadow"]);
  for (const [group, keys] of Object.entries(groups)) for (const key of keys) {
    const ok = await page.evaluate(([g, k]) => window.__room04.setLook(g, k), [group, key]);
    expect(ok, `${group}=${key}`).toBe(true);
  }
  await page.evaluate(() => window.__room04.resetLook());
  expect(await page.evaluate(() => window.__room04.setLook("wall", "no-such-colour"))).toBe(false);
  await page.evaluate(() => window.__room04.setLook("wallpaper", "stripe"));
  expect((await page.evaluate(() => window.__room04.look())).wallpaper).toBe("stripe");
  await page.evaluate(() => window.__room04.setLook("wall", "blush")); // a paint colour replaces the paper
  expect((await page.evaluate(() => window.__room04.look())).wallpaper).toBe("none");
  await page.locator("#randomLook").click();
  await expect(page.locator("#resetLook")).toBeVisible();
  const after = await page.evaluate(() => { const i = window.__room04.info(); return { v: i.vertices, m: i.meshes, d: i.drawCalls, look: i.look }; });
  // A clock, lamp set or stool design that was chosen during the run is built once (lazily, the mesh diet): count that apart from the swap itself.
  const lazyNow = await page.evaluate(() => window.__room04.lazyWeight());
  after.v -= lazyNow.v - base.lazyV; after.m -= lazyNow.m - base.lazyM;
  const rugDelta = await page.evaluate(() => { const r = window.__room04.rugState(); return r.vertices - r.roundVertices; }); // the random cafe may lay a rectangular rug (a box instead of the round cylinder)
  expect(after.v - rugDelta, "a look swap adds no geometry (apart from the rug's own shape)").toBe(base.v);
  expect(after.m).toBe(base.m);
  expect(after.d).toBeLessThanOrEqual(base.d + 1);
  await page.locator("#resetLook").click();
  expect(await page.evaluate(() => window.__room04.look())).toEqual(base.look);
  expect(errors).toEqual([]);
});


test("Room 04 lounge upholstery swaps preserve drawing cost", async ({ page }) => {
  for (const width of [390, 1440]) {
    await open(page, width);
    const summary = await page.evaluate(() => {
      const r = window.__room04;
      r.setView("lounge", true);
      return r.lookGroups().lounge.map((key) => {
        r.setLook("lounge", key);
        const { meshes, vertices, drawCalls } = r.info();
        return { key: r.look().lounge, meshes, vertices, drawCalls };
      });
    });
    expect(summary.map(({ key }) => key)).toEqual(["terracotta", "olive", "navy", "plum", "sage", "cocoa"]);
    const [{ meshes, vertices, drawCalls }] = summary;
    for (const preset of summary) expect(preset).toMatchObject({ meshes, vertices, drawCalls });
  }
});

test("Room 04 lounge plants grow from their soil and clear the wainscot and sofa", async ({ page }) => {
  await open(page, 1440);
  const { loungePlantFit: plant } = await page.evaluate(() => window.__room04.info());
  expect(plant.stemRoots).toHaveLength(7);
  for (const root of plant.stemRoots) {
    expect(root.depthMm).toBe(20);
    expect(root.radiusMm).toBeLessThanOrEqual(100);
  }
  expect(plant.branchJoins).toHaveLength(14);
  for (const join of plant.branchJoins) {
    expect(join.distanceMm, "a branch starts on its main stem's centre line (measured, within sampling error)").toBeLessThanOrEqual(2);
    expect(join.overlapMm).toBeGreaterThanOrEqual(3);
  }
  expect(plant.leafCount).toBe(154);
  expect(plant.leafPrototypeVertices).toBe(70);
  expect(plant.leafBoundsMm.xMax).toBeLessThanOrEqual(3195); // right wall is x = 3200 mm
  // The fig reaches over the outlet at z = 2.73 m, with room behind it for the front wall trim.
  expect(plant.leafBoundsMm.zMin).toBeLessThan(2730);
  expect(plant.leafBoundsMm.zMax).toBeLessThan(3540);
  expect(plant.leafBoundsMm.zMin).toBeGreaterThan(2150); // banquette ends near z = 2130 mm
  // The oak cap of the 3.2 m wall projects 60 mm. The nearest point
  // of the rolled arm is z = .335 - .105 * 1.06, or 223.7 mm.
  for (const pot of [plant, plant.autumn]) {
    expect(Math.abs(pot.footGapMm)).toBeLessThan(.5);
    expect(pot.leafBoundsMm.xMax).toBeLessThan(3135);
  }
  expect(plant.autumn.leafCount).toBe(192);
  expect(plant.autumn.rootDepthMm).toHaveLength(6);
  expect(Math.min(...plant.autumn.rootDepthMm)).toBeGreaterThan(15);
  expect(plant.autumn.leafBoundsMm.zMax).toBeLessThan(215);
});

test("Room 04 skips the shadow pass when nothing shadow-casting changes", async ({ page }) => {
  await open(page, 390);
  const counts = await page.evaluate(() => window.__room04.shadowDrawCalls());
  expect(counts.first).toBeGreaterThan(counts.second);
  expect(counts.first - counts.second).toBeGreaterThan(5);
});

test("Room 04 views are standing stations: no overview, the room opens in the middle of the room, and every station turns all the way round", async ({ page }) => {
  for (const width of [1440, 390]) {
    const errors = await open(page, width);
    const pose = () => page.evaluate(() => { const r = window.__room04; return { p: r.camera.position.toArray().map((v) => +v.toFixed(2)), fov: r.camera.fov, view: r.view() }; });
    await expect(page.locator('[data-view="overview"]')).toHaveCount(0);
    const start = await pose();
    expect(start.view).toBe("middle");
    await expect(page.locator('[data-view="middle"]')).toHaveAttribute("aria-pressed", "true");
    const seen = new Set([start.p.join(",")]);
    for (const view of ["window", "lounge", "counter", "entry"]) {
      await page.locator(`[data-view="${view}"]`).click();
      await page.waitForFunction((v) => window.__room04.view() === v, view);
      await page.waitForTimeout(1200);
      await expect(page.locator(`[data-view="${view}"]`)).toHaveAttribute("aria-pressed", "true");
      const pos = await pose(); expect(pos.view).toBe(view); seen.add(pos.p.join(","));
      // From every station the head turns all the way round: eight different headings, back to the first after a full turn.
      const headings = await page.evaluate(() => { const r = window.__room04, out = []; for (let i = 0; i < 8; i++) { r.centerLook(Math.PI / 4, 0); const d = r.camera.getWorldDirection(new r.camera.position.constructor()); out.push(d.x.toFixed(2) + "," + d.z.toFixed(2)); } return out; });
      expect(new Set(headings).size, view + ": eight headings round the circle").toBe(8);
      expect((await pose()).p, view + ": turning the head does not move the camera").toEqual(pos.p);
    }
    expect(seen.size, "five distinct stations").toBe(5);
    await page.locator('[data-view="middle"]').click(); await page.waitForTimeout(1200);
    const back = await pose(); expect(back.p).toEqual(start.p); expect(back.fov).toBe(start.fov);
    expect(errors).toEqual([]);
  }
});


test("Room 04 poster defers the 3D scene and portal arrivals enter directly", async ({ page }) => {
  const requests = []; page.on("request", (request) => requests.push(request.url()));
  await page.goto(PAGE + "?hint=0");
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#enter")).toBeVisible();
  expect(await page.evaluate(() => Boolean(window.__room04))).toBe(false);
  expect(requests.some((url) => /\/cafe\.js|\/vendor\/three/.test(url))).toBe(false);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  await expect(page.locator("#poster")).toBeHidden();
  await page.waitForFunction((vertices) => window.__room04.info().vertices === vertices, LEDGER.scene.vertices, { timeout: 60000 });
  // Resource timing entries appear only once each deferred image finishes loading.
  await expect.poll(() => page.evaluate(() => {
    const first = performance.getEntriesByName("room04-first-render")[0].startTime;
    return performance.getEntriesByType("resource").filter((entry) => /room04-print-(?:p[124-8]-|river-evening-v1)|room04-clock-[ab]-dial/.test(entry.name)).map((entry) => entry.startTime > first);
  }), { timeout: 15000 }).toEqual(Array(10).fill(true));
  for (const from of ["room01", "room02", "room03"]) {
    await page.goto(`${PAGE}?from=${from}&hint=0`);
    await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
    await expect(page.locator("#poster")).toBeHidden();
    expect(await page.evaluate(() => performance.getEntriesByType("resource").some((entry) => entry.name.includes("poster-shanghai-")))).toBe(false);
  }
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe("Room 04 immersive at " + viewport.width + "px", () => {
    test.use({ viewport, deviceScaleFactor: viewport.width === 390 ? 2 : 1, hasTouch: viewport.width === 390, reducedMotion: "reduce" });
    test("keeps the room controls, history and travel usable", async ({ page }) => {
      await page.goto(PAGE + "?lang=zh&lounge=navy&hint=0");
      const enter = page.locator("#immersiveEnter"), exit = page.locator("#immersiveExit");
      const shell = page.locator(".room"), door = page.locator(".travel-door-dialog");
      await expect(enter).toBeHidden();
      await page.locator("#enter").click();
      await expect(enter).toBeVisible({ timeout: 30000 }); // the room builds in a few seconds, more on a busy machine
      await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1300); // the room opens in the middle (Paul, 2026-11-16); the counter is seen from the entry

      await page.locator("#robotHit").click();
      await page.locator("#bubble [data-travel]").click();
      await expect(door).toBeVisible();
      await expect(door.locator(".travel-door-card")).toHaveCount(4);
      await door.locator(".travel-door-close").click();
      await expect(page.locator("#bubble [data-travel]")).toBeFocused();
      await page.locator("#bubble [data-close]").click();

      await enter.click();
      await expect(shell).toHaveClass(/is-immersive/);
      await expect(exit).toBeFocused();
      await expect(page.locator("#moodNote")).toBeHidden();
      await expect(page.locator("#immersiveExits #portfolioHome")).toBeVisible();
      await expect.poll(async () => {
        const size = await page.locator("#stage canvas").boundingBox();
        return [Math.round(size.width), Math.round(size.height)];
      }).toEqual([viewport.width, viewport.height]);

      for (const view of ["middle", "entry", "window", "lounge", "counter"]) {
        const button = page.locator('[data-view="' + view + '"]');
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
      }
      for (const mood of ["noon", "golden", "rain", "closing", "series", "morning", "golden"]) {
        const button = page.locator('[data-mood="' + mood + '"]');
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
      }
      await page.locator("#noteHit").click();
      await expect(page.locator("#bubble")).toBeVisible();
      await page.locator("#bubble [data-close]").click();
      await page.locator("#centerView").click();
      await expect(page.locator("#centerView")).toHaveAttribute("aria-pressed", "true");
      await page.locator("#lang").click();
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      for (const row of ["#views", "#moods"]) {
        const sizes = await page.locator(row).evaluate((el) => {
          el.scrollLeft = el.scrollWidth;
          return { width: el.clientWidth, scrollWidth: el.scrollWidth, left: el.scrollLeft, wrap: getComputedStyle(el).flexWrap };
        });
        expect(sizes.wrap).toBe("nowrap");
        if (viewport.width === 390) {
          expect(sizes.scrollWidth).toBeGreaterThan(sizes.width);
          expect(sizes.left).toBeGreaterThan(0);
        }
      }

      await exit.click();
      await expect(enter).toBeFocused();
      await expect(shell).not.toHaveClass(/is-immersive/);
      await expect(page.locator("#centerView")).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('[data-mood="golden"]')).toHaveAttribute("aria-pressed", "true");
      await expect(page).toHaveURL(/lang=en/);
      expect(new URL(page.url()).searchParams.get("lounge")).toBe("navy");

      await page.locator('[data-view="lounge"]').click();
      await enter.click();
      await page.locator("#immersiveDoor").click();
      await expect(door).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(door).toBeHidden();
      await expect(shell).toHaveClass(/is-immersive/);
      await page.keyboard.press("Escape");
      await expect(enter).toBeFocused();
      await expect(page.locator('[data-view="lounge"]')).toHaveAttribute("aria-pressed", "true");

      await enter.click();
      await page.goBack();
      await expect(shell).not.toHaveClass(/is-immersive/);
      await expect(enter).toBeFocused();

      await enter.click();
      await page.locator("#immersiveDoor").click();
      await door.locator(".travel-door-go").first().click();
      await expect(page).toHaveURL(/from=room04/);
      await page.goBack();
      await expect(page).toHaveURL(/\/cafe\//);
      await expect(shell).not.toHaveClass(/is-immersive/);
      expect(await page.evaluate(() => history.state?.room04Immersive)).toBeFalsy();
    });
  });
}

test("Room 04 grinder: the beans read as a half-full hopper of many pieces", async ({ page }) => {
  const errors = await open(page, 1440);
  const beans = await page.evaluate(() => window.__room04.beansVisible());
  expect(beans, "individual beans, not a muddy block").toBeGreaterThanOrEqual(150);
  expect(errors).toEqual([]);
});

test("the Shanghai, Slowly record player fits the budget and plays on demand", async ({ page }) => {
  test.setTimeout(180000);
  const errors = await open(page, 390);
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.recordPlayer).toMatchObject({ widthMm: 360, depthMm: 280, heightMm: 110, xMm: 500, zMm: -720, attached: true });
  expect(info.recordPlayer.vertices, "the platter and tonearm stay within their vertex allowance").toBeLessThanOrEqual(1500);
  expect(info.vertices, "the whole scene stays within the vertex cap with the record player in it").toBeLessThanOrEqual(LEDGER.caps.vertices);
  expect(info.drawCalls).toBeLessThanOrEqual(LEDGER.caps.phoneCalls);
  // The room now opens at the entry (初體驗); the record player is a counter-view feature, so tap it from the counter.
  await page.locator('[data-view="counter"]').click(); await page.waitForTimeout(1200);
  const target = page.locator("#recordHit");
  await expect(target, "the record player is tappable in the counter view").toBeVisible();
  const box = await target.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);

  await target.click();
  await expect(page.locator("#bubble [data-line]")).toContainText("慢板，三十三轉。");
  await expect.poll(() => page.evaluate(() => window.__room04.recordPlaying())).toBe(true);
  await expect.poll(() => page.evaluate(() => Math.abs(window.__room04.recordState().robotTilt)), {
    intervals: [25, 25, 25],
  }).toBeGreaterThan(0.04);
  await page.waitForTimeout(850);
  const moving = await page.evaluate(() => window.__room04.recordState());
  expect(moving.platterAngle).not.toBe(0);
  expect(moving.armAngle).toBeLessThan(4.93);
  await target.dispatchEvent("click"); // the tap target follows the spinning platter, so a coordinate click can miss it mid-turn; the event itself is deterministic
  await expect.poll(() => page.evaluate(() => window.__room04.recordPlaying())).toBe(false);
  await page.waitForTimeout(400);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await target.dispatchEvent("click"); // the tap target follows the spinning platter, so a coordinate click can miss it mid-turn; the event itself is deterministic
  await expect.poll(() => page.evaluate(() => window.__room04.recordPlaying())).toBe(true);
  const reducedStart = await page.evaluate(() => window.__room04.recordState());
  await page.waitForTimeout(800);
  const reducedEnd = await page.evaluate(() => window.__room04.recordState());
  expect(reducedEnd.platterAngle).toBe(reducedStart.platterAngle);
  expect(reducedEnd.armAngle).toBeLessThan(4.93);
  await target.dispatchEvent("click"); // the tap target follows the spinning platter, so a coordinate click can miss it mid-turn; the event itself is deterministic
  await expect.poll(() => page.evaluate(() => window.__room04.recordPlaying())).toBe(false);
  await page.waitForTimeout(400);
  expect(errors).toEqual([]);
});

test("the Kyoto drip tower fits the stone, plays once per drop, and respects reduced motion", async ({ page }) => {
  test.setTimeout(180000);
  const errors = await open(page, 390);
  const info = await page.evaluate(() => window.__room04.info());
  const tower = info.dripTower, top = info.backBarStone;
  expect(tower).toMatchObject({ widthMm: 220, depthMm: 180, heightMm: 600, xMm: -2410, zMm: -2040, baseYmm: 900, framePostsInBaseMm: 10 });
  expect(info.vertices, "the scene with the drip tower stays within the vertex cap").toBeLessThanOrEqual(LEDGER.caps.vertices);
  expect(info.vertices).toBe(LEDGER.scene.vertices);
  expect(info.meshes).toBe(LEDGER.scene.meshes);
  expect(info.drawCalls).toBeLessThanOrEqual(LEDGER.caps.phoneCalls);
  expect(tower.xMm - tower.widthMm / 2).toBeGreaterThanOrEqual(top.x0Mm);
  expect(tower.xMm + tower.widthMm / 2).toBeLessThanOrEqual(top.x1Mm);
  expect(tower.zMm - tower.depthMm / 2).toBeGreaterThanOrEqual(top.z0Mm);
  expect(tower.zMm + tower.depthMm / 2).toBeLessThanOrEqual(top.z1Mm);
  expect(tower.baseYmm).toBe(top.topMm);

  await page.locator('[data-view="counter"]').click(); await page.waitForTimeout(1300);
  const target = page.locator("#dripHit");
  await expect(target, "the tower is visible and tappable in the 390px counter station").toBeVisible();
  const box = await target.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(390);
  await target.click();
  await expect(page.locator("#bubble [data-line]")).toHaveText("冰滴，一滴一滴慢慢來。");
  await expect.poll(() => page.evaluate(() => window.__room04.dripPlaying())).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__room04.dripState().dropScales.some((scale) => scale > 0))).toBe(true);
  const falling = await page.evaluate(() => window.__room04.dripState());
  expect(falling.dropsVisible).toBe(true);
  // The drops must move between frames. Poll for it rather than sampling once after a fixed delay: a slow (software) renderer may not draw a frame in 150 ms.
  await expect.poll(() => page.evaluate(() => JSON.stringify(window.__room04.dripState().dropPositions)), { timeout: 10000 }).not.toBe(JSON.stringify(falling.dropPositions));
  await page.waitForTimeout(1400);
  expect((await page.evaluate(() => window.__room04.dripState())).liquidRiseMm).toBeGreaterThan(0);
  await target.click();
  await expect.poll(() => page.evaluate(() => window.__room04.dripPlaying())).toBe(false);
  const stopped = await page.evaluate(() => window.__room04.dripState());
  expect(stopped.dropsVisible).toBe(false); expect(stopped.liquidRiseMm).toBe(0);
  const stoppedFrame = stopped.renderFrame;
  await page.waitForTimeout(180);
  expect((await page.evaluate(() => window.__room04.dripState())).renderFrame).toBe(stoppedFrame);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await target.click();
  const reduced = await page.evaluate(() => window.__room04.dripState());
  expect(reduced.playing).toBe(true); expect(reduced.dropsVisible).toBe(false); expect(reduced.liquidRiseMm).toBe(8);
  await page.waitForTimeout(180);
  expect((await page.evaluate(() => window.__room04.dripState())).renderFrame).toBe(reduced.renderFrame);
  await target.click();
  await expect.poll(() => page.evaluate(() => window.__room04.dripPlaying())).toBe(false);
  expect((await page.evaluate(() => window.__room04.dripState())).liquidRiseMm).toBe(0);
  expect(errors).toEqual([]);
});

test("the drip tower responds to ten desktop taps without breaking its animation", async ({ page }) => {
  test.setTimeout(180000);
  const errors = await open(page, 1280);
  await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1300); // the room opens in the middle (Paul, 2026-11-16); the counter is seen from the entry
  const target = page.locator("#dripHit");
  await expect(target).toBeVisible();
  for (let tap = 0; tap < 10; tap++) {
    await target.click();
    const state = await page.evaluate(() => window.__room04.dripState());
    expect(state.playing).toBe(tap % 2 === 0);
    expect(state.dropPositions.flat().every(Number.isFinite)).toBe(true);
    if (state.playing) {
      await expect(page.locator("#bubble [data-line]")).toHaveText("冰滴，一滴一滴慢慢來。");
      expect(state.dropsVisible).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test("a drip animation frame before its start time still has valid drop positions", async ({ page }) => {
  const errors = await open(page, 1280);
  await page.evaluate(() => {
    const original = Object.getOwnPropertyDescriptor(performance, "now");
    const realNow = performance.now.bind(performance);
    Object.defineProperty(performance, "now", { configurable: true, value: () => realNow() + 5000 });
    try { window.__room04.playDrip(); }
    finally { if (original) Object.defineProperty(performance, "now", original); else delete performance.now; }
  });
  await page.waitForTimeout(100);
  const state = await page.evaluate(() => window.__room04.dripState());
  expect(state.playing).toBe(true);
  expect(state.dropsVisible).toBe(true);
  expect(state.dropPositions.flat().every(Number.isFinite)).toBe(true);
  expect(errors).toEqual([]);
  await page.evaluate(() => window.__room04.stopDrip());
});

for (const width of [390, 360]) {
  test(`mobile view row gives a subtle sideways scroll hint at ${width}px`, async ({ page }) => {
    const errors = await open(page, width);
    const views = page.locator("#views");
    const layout = await views.evaluate((row) => ({
      width: row.clientWidth, scrollWidth: row.scrollWidth,
      tops: [...row.querySelectorAll("button:not([hidden])")].map((button) => Math.round(button.getBoundingClientRect().top)),
      fade: getComputedStyle(row, "::after").backgroundImage,
    }));
    expect(new Set(layout.tops).size).toBe(1);
    expect(layout.scrollWidth).toBeGreaterThan(layout.width);
    expect(layout.fade).toContain("linear-gradient");
    await expect(views).toHaveClass(/has-more/);

    await views.evaluate((row) => { row.scrollLeft = 12; });
    await expect(views).not.toHaveClass(/has-more/);
    await expect.poll(() => views.evaluate((row) => getComputedStyle(row, "::after").content)).toBe("none");
    await views.evaluate((row) => { row.scrollLeft = row.scrollWidth; });
    const last = views.locator('[data-view="middle"]');
    await expect(last).toBeInViewport();
    expect(await last.evaluate((button) => {
      const rect = button.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + Math.min(8, rect.width / 2), rect.top + rect.height / 2);
      return hit === button || button.contains(hit);
    })).toBe(true);
    await last.click();
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await views.evaluate((row) => { row.scrollLeft = 0; });
    expect(errors).toEqual([]);
  });
}

for (const width of [1440, 390]) {
  test(`Room 04 gold random-cafe tag stays on screen in full screen at ${width}px`, async ({ page }) => {
    const errors = await open(page, width);
    const tag = page.locator("#randomLook");
    await expect(tag).toBeVisible();
    expect(await tag.evaluate((el) => getComputedStyle(el).backgroundImage), "gold gradient").toContain("linear-gradient");
    await page.locator("#immersiveEnter").click();
    await expect(tag).toBeVisible();
    const box = await tag.boundingBox();
    expect(box.x, "inside the screen, left edge").toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, "inside the screen, right edge").toBeLessThanOrEqual(width);
    const before = await page.evaluate(() => JSON.stringify(window.__room04.look()));
    await tag.click();
    await expect.poll(() => page.evaluate(() => JSON.stringify(window.__room04.look()))).not.toBe(before);
    await page.locator("#immersiveExit").click();
    await expect(page.locator("#swapActions #randomLook")).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test("Room 04 builds with no leftover counter shift, so every wall frame stays on its print", async ({ page }) => {
  const errors = await open(page, 1440);
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.partShiftLeft, "a counter-curve shift left switched on would move frames, doors and rugs").toBe(0);
  expect(info.art.filter((name) => /room04-print-p[1-8]-/.test(name)).length, "seven original prints accompany the new Shanghai painting").toBe(7);
  expect(info.art).toContain("room04-print-river-evening-v1.webp");
  expect(errors).toEqual([]);
});

test("Room 04 robot faces: friendly by default, sleepy after closing, happy while the record plays, and a tap makes the robot blink", async ({ page }) => {
  const errors = await open(page, 1440);
  const face = () => page.evaluate(() => window.__room04.robotFaceState());
  expect((await face()).state).toBe("default");
  expect((await page.evaluate(() => window.__room04.info())).meshes, "a face is a texture, not a mesh").toBe(LEDGER.scene.meshes);
  await page.locator('[data-mood="closing"]').click(); await page.waitForTimeout(600);
  expect((await face()).state).toBe("sleepy");
  await page.locator('[data-mood="golden"]').click(); await page.waitForTimeout(600);
  expect((await face()).state).toBe("default");
  await page.evaluate(() => window.__room04.playRecord());
  await expect.poll(async () => (await face()).state, { message: "the robot smiles once the audio starts" }).toBe("happy");
  await page.evaluate(() => window.__room04.stopRecordPlayback());
  expect((await face()).state).toBe("default");
  await page.evaluate(() => window.__room04.pokeRobot());
  expect((await face()).blink, "a tap makes the robot blink").toBe(true);
  await expect.poll(async () => (await face()).blink, { timeout: 3000 }).toBe(false);
  expect(errors).toEqual([]);
});

test("Room 04 dust motes drift in the window light only while a shaft is visible, and cost no mesh", async ({ page }) => {
  const errors = await open(page, 1440);
  const dust = () => page.evaluate(() => window.__room04.dustState());
  const golden = await dust();
  expect(golden.visible, "golden hour has window light").toBe(true);
  expect(golden.count).toBeGreaterThan(40);
  await expect.poll(async () => (await dust()).sample[0], { timeout: 4000, message: "the motes move" }).not.toBe(golden.sample[0]);
  expect((await page.evaluate(() => window.__room04.info())).meshes, "dust is Points, not a mesh").toBe(LEDGER.scene.meshes);
  await page.locator('[data-mood="closing"]').click(); await page.waitForTimeout(1500);
  expect((await dust()).visible, "no window light after closing, so no dust").toBe(false);
  await page.locator('[data-mood="rain"]').click(); await page.waitForTimeout(1500);
  expect((await dust()).visible, "no sun shaft in the rain").toBe(false);
  expect(errors).toEqual([]);
});

test("Room 04 menu boards: a tap on the chalk board makes the robot recommend a drink for the mood, a drag does not", async ({ page }) => {
  const errors = await open(page, 1440);
  const boardPoint = async () => page.evaluate(() => { const r = window.__room04.menuScreen(); return r ? { x: r.left + (r.right - r.left) * 0.24, y: (r.top + r.bottom) / 2 } : null; });
  await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1300); // the room opens in the middle (Paul, 2026-11-16); the counter is seen from the entry
  const point = await boardPoint();
  expect(point, "the menu boards are in the entry view").not.toBeNull();
  await page.mouse.move(point.x, point.y); await page.mouse.down(); await page.mouse.move(point.x + 70, point.y + 5, { steps: 6 }); await page.mouse.up();
  await expect(page.locator("#bubble"), "a drag across the board is not a tap").toBeHidden();
  const p2 = await boardPoint();
  await page.mouse.click(p2.x, p2.y);
  await expect(page.locator("#bubble [data-line]")).toContainText("桂花拿鐵");
  await page.locator("#lang").click();
  await expect(page.locator("#bubble [data-line]")).toContainText("Osmanthus Latte");
  await page.locator("#lang").click();
  await page.locator('[data-mood="rain"]').click(); await page.waitForTimeout(500);
  const p3 = await boardPoint(); await page.mouse.click(p3.x, p3.y);
  await expect(page.locator("#bubble [data-line]")).toContainText("熱巧克力");
  await page.locator("#lang").click();
  await expect(page.locator("#bubble [data-line]")).toContainText("hot chocolate");
  await page.locator("#lang").click();
  await expect(page.locator("#menuHit")).toHaveAttribute("aria-label", /菜單/);
  await page.locator('[data-mood="noon"]').click();
  await expect(page.locator("#bubble")).toBeVisible();
  await page.locator("#bubble [data-close]").click();
  await expect(page.locator("#bubble")).toBeHidden();
  expect(errors).toEqual([]);
});

test("Room 04 rugs: each mood brings its rug, a picked rug sticks, and every rectangle keeps both chairs and the table on it", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  const rug = () => page.evaluate(() => window.__room04.rugState());
  const first = await rug();
  expect([first.look, first.shape, first.geometry], "golden hour opens on the round jute weave").toEqual(["weave", "round", "CylinderGeometry"]);
  // The window seat: chair feet (rotated frames) and the table base must stand on the rug, with a margin.
  const feet = () => {
    const seat = { x: -2.42, z: 0.5 }, points = [];
    for (const [cx, cz, yaw] of [[seat.x, seat.z + 0.62, Math.PI], [seat.x + 0.62, seat.z, -Math.PI / 2]]) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const lx = sx * 0.25, lz = sz * 0.25; points.push([cx + lx * Math.cos(yaw) + lz * Math.sin(yaw), cz - lx * Math.sin(yaw) + lz * Math.cos(yaw)]);
    }
    for (let a = 0; a < 4; a++) points.push([seat.x + 0.22 * Math.cos(a * Math.PI / 2 + 0.7), seat.z + 0.22 * Math.sin(a * Math.PI / 2 + 0.7)]);
    return points;
  };
  for (const [mood, key] of [["morning", "ivory"], ["noon", "arches"], ["rain", "oat"], ["closing", "medallion"], ["series", "slate"], ["golden", "weave"]]) {
    await page.locator(`[data-mood="${mood}"]`).click();
    await expect.poll(async () => (await rug()).shape, { timeout: 30000, message: `${mood} brings ${key}` }).toBe(key === "weave" ? "round" : key);
    const state = await rug();
    expect(state.look).toBe(key);
    if (key === "weave") continue;
    expect(state.geometry).toBe("BoxGeometry");
    const r = state.rect, yaw = r.yaw * Math.PI / 180, c = Math.cos(yaw), si = Math.sin(yaw);
    for (const [px, pz] of feet()) {
      const dx = px - r.cx, dz = pz - r.cz, lx = dx * c + dz * si, lz = -dx * si + dz * c;
      expect(Math.abs(lx), `${key}: a chair foot or the table base is off the rug (along)`).toBeLessThanOrEqual(r.w / 2 - 0.04);
      expect(Math.abs(lz), `${key}: a chair foot or the table base is off the rug (across)`).toBeLessThanOrEqual(r.d / 2 - 0.04);
    }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { // clear of the wall (x -3.2) and of the first bar stool
      const px = r.cx + a * r.w / 2 * c - b * r.d / 2 * si, pz = r.cz + a * r.w / 2 * si + b * r.d / 2 * c;
      expect(px, `${key}: the rug stays off the wall`).toBeGreaterThan(-3.17);
      expect(pz, `${key}: the rug stays off the counter stools`).toBeGreaterThan(0);
    }
  }
  // A rug the visitor picks stays through mood changes; reset gives the mood its rug back.
  await page.evaluate(() => window.__room04.setLook("rug", "stripe", true));
  await page.locator('[data-mood="rain"]').click(); await page.waitForTimeout(800);
  expect(await rug(), "the picked rug survives a mood change").toMatchObject({ look: "stripe", chosen: true });
  await page.evaluate(() => window.__room04.resetLook());
  await expect.poll(async () => (await rug()).look, { timeout: 30000 }).toBe("oat");
  expect(errors).toEqual([]);
});

test("Room 04 random cafe: it picks a different rug each time and the next mood change still brings the mood's rug", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  const rug = () => page.evaluate(() => window.__room04.rugState());
  const seen = new Set([(await rug()).look]);
  for (let i = 0; i < 6; i++) {
    const before = (await rug()).look;
    await page.evaluate(() => window.__room04.randomLook());
    const after = await rug();
    expect(after.look, "the random cafe changes the rug").not.toBe(before);
    expect(after.chosen, "a random rug does not lock the rug").toBe(false);
    seen.add(after.look);
  }
  expect(seen.size, "the random cafe visits several rugs").toBeGreaterThan(2);
  await page.locator('[data-mood="rain"]').click();
  await expect.poll(async () => (await rug()).look, { timeout: 30000 }).toBe("oat");
  expect(errors).toEqual([]);
});

for (const width of [390, 1440]) {
  test(`Room 04 TradeRadar goods clear the poufs and fit the feeder at ${width}px`, async ({ page }) => {
    const errors = await open(page, width);
    const { loungeBackpackFit: bag, radarBowlFit: bowl, radarFlaskFit: flask } = await page.evaluate(() => window.__room04.info());
    expect(Math.abs(flask.footGapMm)).toBeLessThan(.1);
    expect(flask.widthMm).toBeCloseTo(74, 0);
    expect(flask.heightMm).toBeCloseTo(291, 0);
    expect(flask.counterEdgeMm).toBeGreaterThan(50);
    expect(bag.colour).toBe("amber");
    expect(Math.abs(bag.floorGapMm)).toBeLessThan(1);
    expect(Math.min(bag.gapToPoufMm, bag.gapToPouf2Mm, bag.gapToDockMm, bag.gapToStoolMm, bag.rugGapMm)).toBeGreaterThan(20);
    expect(bowl.diameterMm).toBeCloseTo(160, 1);
    expect(bowl.matGapMm).toBeGreaterThan(10);
    expect(bowl.seatMm, "support at the step").toBeGreaterThan(3);
    expect(bowl.slotMm, "clearance inside the cutout").toBeGreaterThan(1);
    expect(bowl.clipGapMm).toBeGreaterThan(1);
    expect(bowl.waterFreeboardMm).toBeGreaterThan(5);
    expect(errors).toEqual([]);
  });
}

test("Room 04 cat's corner: the cat loads into its basket, the bowls stand on the mat, and the whole corner stays inside the budget", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  await expect.poll(async () => (await page.evaluate(() => window.__room04.catState())).loaded, { timeout: 30000 }).toBe(true);
  const cat = await page.evaluate(() => window.__room04.catState());
  expect(Math.hypot(cat.x - cat.nook[0], cat.z - cat.nook[1]), "the cat lies in the middle of its basket").toBeLessThan(0.01);
  expect(cat.cushionTop - cat.y, "the cat sinks a few millimetres into the cushion").toBeGreaterThan(0.003);
  expect(cat.cushionTop - cat.y).toBeLessThan(0.012);
  expect(cat.widthM, "a curled adult cat is 35 to 50 cm across").toBeGreaterThanOrEqual(0.35);
  expect(cat.widthM).toBeLessThanOrEqual(0.50);
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.vertices, "vertices stay under the cap").toBeLessThanOrEqual(LEDGER.caps.vertices);
  expect(info.meshes, "meshes stay under the cap").toBeLessThanOrEqual(LEDGER.caps.meshes);
  expect(info.meshes, "the cat and the kibble are the only meshes of the corner").toBe(LEDGER.scene.meshes);
  expect(errors).toEqual([]);
});

test("Room 04 cat answers a tap with a line in its bubble", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  await expect.poll(async () => (await page.evaluate(() => window.__room04.catState())).loaded, { timeout: 30000 }).toBe(true);
  await page.locator('[data-view="middle"]').click(); await page.waitForTimeout(1500);
  await page.waitForTimeout(600); // the middle station opens on the corner left of the door, where the cat sleeps
  await expect(page.locator("#catHit")).toBeVisible();
  await page.locator("#catHit").click();
  await expect(page.locator("#bubble")).toBeVisible();
  const first = await page.locator("#bubble [data-line]").textContent();
  expect(["喵～ 😺", "呼嚕呼嚕… 😽"]).toContain(first);
  await page.locator("#catHit").click();
  expect(await page.locator("#bubble [data-line]").textContent(), "the next tap says something else").not.toBe(first);
  expect(errors).toEqual([]);
});

test("Room 04 turning: a swipe across a phone turns about 125 degrees and glides on after the finger lifts", async ({ page }) => {
  const errors = await open(page, 390);
  const canvas = page.locator("#stage canvas"), box = await canvas.boundingBox();
  const yaw = () => page.evaluate(() => window.__room04.lookYaw());
  const y = box.y + box.height * 0.82; // the floor: clear of the robot and other tap targets
  // a slow, careful drag across the canvas (the finger stops before lifting): about 200 degrees, no glide
  const a0 = await yaw();
  await page.mouse.move(box.x + box.width - 10, y); await page.mouse.down();
  await page.mouse.move(box.x + 10, y, { steps: 20 }); await page.waitForTimeout(250); await page.mouse.up();
  const turned = Math.abs((await yaw()) - a0) * 180 / Math.PI;
  expect(turned, "a full swipe on a phone turns about 125 degrees").toBeGreaterThan(95);
  expect(turned).toBeLessThan(145);
  await page.waitForTimeout(400);
  expect(Math.abs((await yaw()) - a0) * 180 / Math.PI - turned, "a drag that stopped does not glide").toBeLessThan(1);
  // a quick flick keeps turning after the finger lifts
  await page.mouse.move(box.x + box.width / 2 + 60, y); await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 60, y, { steps: 4 }); await page.mouse.up();
  const lifted = await yaw(); await page.waitForTimeout(600);
  expect(Math.abs((await yaw()) - lifted), "a flick glides on").toBeGreaterThan(0.02);
  expect(errors).toEqual([]);
});

test("Room 04 the robot at the machine answers a tap too, and on a phone the entry view shows both robots whole", async ({ page }) => {
  const errors = await open(page, 390);
  await page.locator('[data-view="entry"]').click(); await page.waitForTimeout(1500);
  const sides = await page.evaluate(() => { const st = document.getElementById("stage").getBoundingClientRect(), a = window.__room04.robotScreen(), b = window.__room04.baristaScreen(); return { w: st.width, a: [a.left - st.left, a.right - st.left], b: [b.left - st.left, b.right - st.left] }; });
  for (const [name, [l, r]] of [["greeter", sides.a], ["barista", sides.b]]) { expect(l, `${name} is whole on the left`).toBeGreaterThanOrEqual(0); expect(r, `${name} is whole on the right`).toBeLessThanOrEqual(sides.w); }
  await expect(page.locator("#baristaHit")).toBeVisible();
  await page.locator("#baristaHit").click();
  await expect(page.locator("#bubble")).toBeVisible();
  const first = await page.locator("#bubble [data-line]").textContent();
  expect(first).toContain("奶泡");
  await page.locator("#baristaHit").click();
  expect(await page.locator("#bubble [data-line]").textContent(), "the next tap says something else").not.toBe(first);
  expect(errors).toEqual([]);
});

test("Room 04 lounge tablet: dark by day, lit at night with a pulse, and a tap shows day or night lines", async ({ page }) => {
  const errors = await open(page, 1440);
  await page.locator('[data-view="lounge"]').click(); await page.waitForTimeout(1500);
  expect((await page.evaluate(() => window.__room04.tabletState())).night, "golden hour is not night").toBe(false);
  await page.locator("#tabletHit").click();
  await expect(page.locator("#bubble [data-line]")).toContainText("天氣");
  await page.locator('[data-mood="series"]').click(); await page.waitForTimeout(800);
  expect((await page.evaluate(() => window.__room04.tabletState())).night).toBe(true);
  await page.evaluate(() => window.__room04.pokeTablet());
  await expect.poll(async () => (await page.evaluate(() => window.__room04.tabletState())).glow, { timeout: 3000, message: "the pulse throws light on the marble" }).toBeGreaterThan(0.3);
  await page.locator("#tabletHit").click();
  await expect(page.locator("#bubble [data-line]"), "a night line").toHaveText(/歌單|末班|明天見|追劇/);
  expect(errors).toEqual([]);
});

test("Room 04 ?perf=1 shows a small FPS read-out while the view moves, and nothing without it", async ({ page }) => {
  const errors = await open(page, 390);
  expect(await page.locator("pre", { hasText: /^frame avg/ }).count(), "no read-out without ?perf=1").toBe(0);
  await page.goto("/prototype/roomverse-3d/cafe/?perf=1"); await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04 && window.__room04.catState().loaded, null, { timeout: 120000 });
  const box = await page.locator("#stage canvas").boundingBox(), y = box.y + box.height * 0.82;
  await page.mouse.move(box.x + box.width - 10, y); await page.mouse.down();
  for (let i = 0; i < 40; i++) { await page.mouse.move(box.x + box.width - 10 - i * 7, y); await page.waitForTimeout(40); }
  await page.mouse.up();
  await expect(page.locator("pre", { hasText: /^frame avg/ })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("Room 04 the record player plays its rendered jazz track and stops with it", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440);
  expect((await page.evaluate(() => window.__room04.soundState())).playing, "silent until the record is started").toBe(false);
  await page.evaluate(() => window.__room04.playRecord());
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).currentTime, { timeout: 8000, message: "media time advances" }).toBeGreaterThan(0.1);
  const on = await page.evaluate(() => window.__room04.soundState());
  expect(on.playing).toBe(true);
  await page.evaluate(() => window.__room04.stopRecordPlayback());
  expect((await page.evaluate(() => window.__room04.soundState())).playing, "it stops with the record").toBe(false);
  expect(errors).toEqual([]);
});

test("Room 04 the record player: a hint to tap it (not in late-night moods), two tracks that take turns, and a rain layer", async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page, 1440, "zh", "");
  await page.locator('[data-mood="closing"]').click();
  await page.locator('[data-view="counter"]').click(); await page.waitForTimeout(3600);
  await expect(page.locator("#bubble"), "no hint after closing").toBeHidden();
  await page.locator('[data-mood="golden"]').click();
  await expect(page.locator("#bubble [data-line]"), "the hint shows in a day mood").toContainText("唱盤", { timeout: 8000 });
  await page.waitForTimeout(500);
  await page.locator("#recordHit").click(); // a real tap on the record player ends the hint and starts track 1
  await expect(page.locator("#bubble [data-line]")).toContainText("慢板");
  await expect(page.locator("#bubble [data-cover]"), "the first record shows its cover").toHaveAttribute("src", /room04-record-cover-0-v1\.webp/);
  await expect.poll(async () => page.locator("#bubble [data-cover]").evaluate((img) => img.complete && img.naturalWidth > 0), { timeout: 15000, message: "the cover image loads" }).toBe(true);
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).currentTime, { timeout: 8000 }).toBeGreaterThan(0.1);
  expect((await page.evaluate(() => window.__room04.soundState())).title).toBe("慢板");
  await page.locator("#recordHit").dispatchEvent("click"); // stop
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).playing).toBe(false);
  await page.locator("#recordHit").dispatchEvent("click"); // start again: the next track
  await expect(page.locator("#bubble [data-line]")).toContainText("十里洋場"); // Bund Swing plays second (Paul 2026-11-30)
  await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /room04-record-cover-3-v1\.webp/);
  expect((await page.evaluate(() => window.__room04.soundState())).title).toBe("十里洋場");
  await page.locator('[data-mood="rain"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).rain, { timeout: 4000, message: "the rain joins in the rain mood" }).toBe(true);
  await page.locator('[data-mood="golden"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).rain, { timeout: 4000 }).toBe(false);
  await page.locator("#recordHit").dispatchEvent("click");
  expect(errors).toEqual([]);
});

// Paul 2026-11-20: on a phone the record hint sat above the record player, over the robot's head. The record bubbles now sit just below the record player.
for (const width of [390, 1440]) {
  test(`Room 04 the record hint sits below the record player and leaves the robots' heads clear (${width}px)`, async ({ page }) => {
    test.setTimeout(150000);
    const errors = await open(page, width, "zh", "");
    await page.evaluate(() => window.__room04.setView("counter"));
    await expect(page.locator("#bubble [data-line]"), "the hint shows").toContainText("唱盤", { timeout: 15000 });
    await page.waitForTimeout(600);
    const r = await page.evaluate(() => {
      const bubble = document.getElementById("bubble").getBoundingClientRect(), room = window.__room04, box = (q) => (q ? { left: q.left, right: q.right, top: q.top, bottom: q.bottom } : null);
      return { bubble: box(bubble), record: box(room.recordScreen()), robots: [room.robotScreen(), room.baristaScreen()].map(box).filter(Boolean) };
    });
    expect(r.bubble.top, "the bubble starts at or below the record player's bottom edge").toBeGreaterThanOrEqual(r.record.bottom - 2);
    for (const robot of r.robots) { // the head is the top part of a robot's box; the lower part is hidden behind the counter anyway
      const head = { top: robot.top, bottom: robot.top + (robot.bottom - robot.top) * 0.5, left: robot.left, right: robot.right };
      const overlaps = r.bubble.left < head.right && r.bubble.right > head.left && r.bubble.top < head.bottom && r.bubble.bottom > head.top;
      expect(overlaps, "the hint does not cover a robot's head").toBe(false);
    }
    expect(errors).toEqual([]);
  });
}

test("Room 04 Shanghai night and slow day: the neon sign glows at night only, and a third record starts first at night", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440, "zh");
  const vibe = () => page.evaluate(() => window.__room04.vibeState());
  await page.evaluate(() => window.__room04.setMood("golden"));
  await expect.poll(async () => (await vibe()).neonVisible, { message: "no neon by day" }).toBe(false);
  expect((await vibe()).haloVisible, "no neon wash on the brick by day").toBe(false);
  await page.evaluate(() => window.__room04.setMood("closing"));
  await expect.poll(async () => (await vibe()).neon, { timeout: 6000, message: "the neon is on at night" }).toBeGreaterThan(0.8);
  await page.evaluate(() => window.__room04.playRecord()); // the first start at night plays the third record
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).title, { timeout: 6000 }).toBe("夜色外灘");
  await expect.poll(async () => (await page.evaluate(() => window.__room04.soundState())).currentTime, { timeout: 12000 }).toBeGreaterThan(0.1);
  await page.evaluate(() => window.__room04.stopRecordPlayback());
  await page.evaluate(() => window.__room04.setMood("rain"));
  await expect.poll(async () => (await vibe()).neonVisible, { timeout: 6000, message: "the neon glows in the rain too" }).toBe(true);
  expect((await vibe()).haloVisible, "the neon colours the brick around it").toBe(true);
  expect(errors).toEqual([]);
});

test("Room 04 the records play on: one tap plays the four one after another with no time limit until the visitor stops them", async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page, 1440);
  await page.locator('[data-mood="golden"]').click();
  await page.locator('[data-view="counter"]').click(); await page.waitForTimeout(3500);
  await page.locator("#recordHit").click(); // one tap
  const state = () => page.evaluate(() => window.__room04.soundState());
  const titles = ["慢板", "午後弄堂", "夜色外灘", "十里洋場"];
  await expect.poll(async () => (await state()).playlist, { timeout: 8000 }).toBe(true);
  const first = (await state()).title;
  await page.evaluate(() => window.__room04.recordNext()); // jump to the next piece, as the end of a piece does
  await expect.poll(async () => (await state()).title, { timeout: 20000, message: "the next record follows by itself" }).not.toBe(first);
  const second = (await state()).title;
  await expect.poll(async () => page.locator("#bubble [data-cover]").getAttribute("src"), { timeout: 8000, message: "the bubble shows the new cover" }).toContain(`room04-record-cover-${titles.indexOf(second)}-`);
  expect((await state()).playing).toBe(true);
  await page.waitForTimeout(31000); // longer than the old 30 s limit
  expect((await state()).playing, "no time limit").toBe(true);
  expect(await page.evaluate(() => window.__room04.recordPlaying())).toBe(true);
  await page.locator("#recordHit").dispatchEvent("click"); // the next tap stops it
  await expect.poll(async () => (await state()).playing).toBe(false);
  // The fourth record (Paul 2026-11-18): a joyful old-Shanghai swing with its own cover; it is in the loop, and it plays notes.
  expect(await page.evaluate(() => window.__room04.soundTracks())).toEqual(titles);
  // Bund Swing remains second. Search at most one complete round of all twelve manual sides, not the old six-side bound.
  for (let i = 0; i < 12 && !((await state()).playing && (await state()).title === "十里洋場"); i++) { await page.locator("#recordHit").dispatchEvent("click"); await expect.poll(async () => (await state()).playing).toBe(true); if ((await state()).title !== "十里洋場") { await page.locator("#recordHit").dispatchEvent("click"); await expect.poll(async () => (await state()).playing).toBe(false); } }
  expect((await state()).title).toBe("十里洋場");
  await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /room04-record-cover-3-v1\.webp/);
  await expect.poll(async () => page.locator("#bubble [data-cover]").evaluate((img) => img.complete && img.naturalWidth > 0), { timeout: 15000, message: "the fourth cover loads" }).toBe(true);
  const before = (await state()).currentTime;
  await expect.poll(async () => (await state()).currentTime - before, { timeout: 10000, message: "the swing plays" }).toBeGreaterThan(0.3);
  await page.locator("#recordHit").dispatchEvent("click");
  expect(errors).toEqual([]);
});

test("the right-wall sconces light the Lounge after dark, a little in the afternoon, and are off in the morning", async ({ page }) => {
  const errors = await open(page, 1440);
  const level = () => page.evaluate(() => window.__room04.sconceLight());
  await page.evaluate(() => window.__room04.setMood("closing"));
  await expect.poll(level, { timeout: 10000 }).toBeGreaterThan(0.8);
  await page.waitForTimeout(1000); // the mood change eases over 0.6 s: read the settled level
  const closing = await level();
  // Paul 2026-12-15 (Lounge light): the same light stays on at a lower level in the afternoon, so the seats are rimmed with warm light by day too; it must stay clearly weaker than after dark.
  await page.evaluate(() => window.__room04.setMood("noon"));
  await page.waitForTimeout(1000);
  const noon = await level();
  expect(noon, "a warm light stays on in the afternoon").toBeGreaterThan(0.5);
  expect(noon, "and it is weaker than after dark").toBeLessThan(closing);
  await page.evaluate(() => window.__room04.setMood("morning"));
  await expect.poll(level, { timeout: 10000 }).toBe(0);
  expect(errors).toEqual([]);
});

// Paul 2026-11-20: a glowing ring over the record player until it is tapped (like Rooms 02 and 03); it lets taps through and hides on hint=0.
for (const width of [390, 1440]) {
  test(`Room 04 a glowing ring marks the record player until it is tapped (${width}px)`, async ({ page }) => {
    test.setTimeout(150000);
    const errors = await open(page, width, "zh", "");
    await page.evaluate(() => window.__room04.setView("counter"));
    const ring = page.locator("#recordRing");
    await expect(ring, "the ring shows over the record player").toBeVisible({ timeout: 15000 });
    const r = await page.evaluate(() => { const q = document.getElementById("recordRing").getBoundingClientRect(), rec = window.__room04.recordScreen(); return { rx: (q.left + q.right) / 2, ry: (q.top + q.bottom) / 2, cx: (rec.left + rec.right) / 2, cy: (rec.top + rec.bottom) / 2, pe: getComputedStyle(document.getElementById("recordRing")).pointerEvents }; });
    expect(Math.hypot(r.rx - r.cx, r.ry - r.cy), "centred on the record player").toBeLessThan(6);
    expect(r.pe, "taps go through").toBe("none");
    await page.locator("#recordHit").dispatchEvent("click");
    await expect(ring, "found: the ring goes away").toBeHidden();
    expect(errors).toEqual([]);
  });
}
test("Room 04 hint=0 keeps the record ring away", async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, 1440, "zh", "&hint=0");
  await page.evaluate(() => window.__room04.setView("counter")); await page.waitForTimeout(1500);
  await expect(page.locator("#recordRing")).toBeHidden();
  expect(errors).toEqual([]);
});

test("Room 04 receipt printer: it stands on the counter, has a tap area, and prints a mood receipt", async ({ page }) => {
  const errors = await open(page, 1440);
  await page.evaluate(() => window.__room04.setView("counter")); await page.waitForTimeout(1500);
  await expect(page.locator("#printerHit")).toBeVisible();
  await expect(page.locator("#printerHit")).toHaveAttribute("aria-label", /小票機/);
  const audit = await page.evaluate(() => window.__room04.physicsAudit().find((entry) => entry.name === "counter-receipt-printer"));
  expect(audit?.ok, audit?.detail).toBe(true);
  expect(await page.evaluate(() => window.__room04.receiptState())).toMatchObject({ shown: false, number: 0 });
  await page.evaluate(() => document.getElementById("printerHit").click()); // the overlay may sit under another tap area in some views; the wiring is what is tested here
  await expect.poll(() => page.evaluate(() => window.__room04.receiptState().amount), { timeout: 8000 }).toBeGreaterThan(0.95);
  const first = await page.evaluate(() => window.__room04.receiptState());
  expect(first).toMatchObject({ shown: true, number: 1 });
  expect(first.line).toContain("黃金時刻");
  await page.locator('#moods button[data-mood="rain"]').click();
  await page.evaluate(() => document.getElementById("printerHit").click());
  const second = await page.evaluate(() => window.__room04.receiptState());
  expect(second.number).toBe(2);
  expect(second.line).toContain("下雨天");
  expect(errors).toEqual([]);
});

test("Room 04 shows the guide instead of its responsive lead and remembers dismissal", async ({ page }) => {
  test.setTimeout(300000);
  const errors = await open(page, 390);
  const guide = page.locator("#roomGuide");
  await expect(guide).toBeVisible();
  await expect(page.locator("#guideTips li")).toHaveCount(3);
  await expect(page.locator("#lead")).toBeHidden();
  await expect(page.locator("#splitHow")).toHaveAttribute("href", "/ai-lab/how-made/?lang=zh");
  const phone = await page.locator("#lead").innerText();
  expect(phone).toContain("拖曳環顧");
  expect(phone.length).toBeLessThan(60);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => page.locator("#lead").innerText()).toContain("窗邊光影與橡木吧台");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.locator("#lead").innerText()).toContain("拖曳環顧");
  await page.locator("#guideClose").click();
  await expect(guide).toBeHidden();
  await expect(page.locator("#guideOpen")).toBeFocused();
  await page.reload();
  await expect(page.locator("#lead")).toBeVisible();
  await page.locator("#enter").click();
  await expect(page.locator("#guideOpen")).toBeVisible();
  await expect(guide).toBeHidden();
  await page.locator("#guideOpen").click();
  await expect(guide).toBeVisible();
  await expect(page.locator("#guideClose")).toBeFocused();
  const en = await open(page, 390, "en");
  await expect(guide).toBeVisible();
  await expect(page.locator("#guideTitle")).toHaveText("Try these three");
  await expect(page.locator("#splitHow")).toHaveAttribute("href", "/ai-lab/how-made/?lang=en");
  expect(await page.locator("#lead").innerText()).toContain("Drag to look around");
  expect([...errors, ...en]).toEqual([]);
});
