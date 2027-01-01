import { expect, test } from "@playwright/test";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";

// ROOMVERSE 3D: a poster first (no 3D download until the visitor asks), then a 3D room whose feeling,
// wall and rug can be changed. Furniture models are placed on the floor by their measured bounds.
const PAGE = "/prototype/roomverse-3d/";
const IMMERSIVE_QA = process.env.ROOM01_IMMERSIVE_QA;
const POSTCARD_QA = process.env.ROOM01_POSTCARD_QA;
if (IMMERSIVE_QA) await mkdir(IMMERSIVE_QA, { recursive: true });
if (POSTCARD_QA) await mkdir(POSTCARD_QA, { recursive: true });
const immersiveShot = async (page, name) => { if (IMMERSIVE_QA) await page.screenshot({ path: `${IMMERSIVE_QA}/${name}.png` }); };
const postcardShot = async (page, name) => { if (POSTCARD_QA) await page.screenshot({ path: `${POSTCARD_QA}/${name}.png` }); };

test.describe("Room 01 mobile immersive", () => {
  test.use({ deviceScaleFactor: 2 });

  test("portrait keeps the panel state, room controls, and page scroll on exit", async ({ page }) => {
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?lang=zh&mood=golden`);
    await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
    const before = await page.evaluate(() => ({ room: document.querySelector(".room").getBoundingClientRect().height, canvas: [document.querySelector("#stage canvas").width, document.querySelector("#stage canvas").height], toolbarHidden: document.querySelector("#roomToolbar").hidden, panelHidden: document.querySelector("#panel").hidden }));
    expect(before.canvas).toEqual([537, 735]);
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await immersiveShot(page, "portrait-before");
    await page.locator("#immersiveEnter").click();
    await page.waitForFunction(() => document.querySelector("#stage canvas").height === 1266);
    const full = await page.evaluate(() => { const r = document.querySelector(".room").getBoundingClientRect(), s = document.querySelector("#stage").getBoundingClientRect(), c = document.querySelector("#stage canvas"); return { room: [r.width, r.height], stage: [s.width, s.height], canvas: [c.width, c.height], overflow: getComputedStyle(document.documentElement).overflow }; });
    expect(full).toEqual({ room: [390, 844], stage: [390, 844], canvas: [585, 1266], overflow: "hidden" });
    const immersiveShuffle = page.locator("#immersiveControls .immersive-moods > button.shuffle");
    await expect(immersiveShuffle).toHaveClass(/shuffle/);
    await expect(immersiveShuffle).toHaveText("隨機搭一間");
    const shuffleBox = await immersiveShuffle.boundingBox();
    expect(shuffleBox.height).toBeGreaterThanOrEqual(44);
    expect(await immersiveShuffle.evaluate((button) => getComputedStyle(button).backgroundColor)).toBe("rgb(240, 212, 141)");
    await expect(immersiveShuffle).toBeVisible();
    await page.waitForFunction(() => { const row = document.querySelector("#immersiveControls .immersive-moods .immersive-row"), selected = row.querySelector('button[data-key="golden"]'), r = row.getBoundingClientRect(), b = selected.getBoundingClientRect(); return b.left >= r.left && b.right <= r.right; });
    expect(await immersiveShuffle.evaluate((button) => { const r = button.getBoundingClientRect(), row = button.parentElement.getBoundingClientRect(); return r.left >= row.left && r.right <= row.right; })).toBe(true);
    expect(await page.evaluate(() => { const action = document.querySelector("#immersiveControls .immersive-moods > button.shuffle").getBoundingClientRect(), moods = document.querySelector("#immersiveControls .immersive-moods .immersive-row").getBoundingClientRect(); return action.right <= moods.left; })).toBe(true);
    await expect(page.locator("#roomToolbar")).toBeHidden(); await expect(page.locator("#panel")).toBeHidden();
    await immersiveShot(page, "portrait-full-golden");
    await page.locator('#immersiveControls button[data-key="tech"]').click();
    await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="tech"]')).toHaveAttribute("aria-pressed", "true");
    await immersiveShot(page, "portrait-full-night");
    await page.locator('#immersiveControls button[data-view="tv"]').click();
    await expect(page.locator("#panel .camera-tv")).toHaveAttribute("aria-pressed", "true");
    const canvas = page.locator("#stage canvas"), box = await canvas.boundingBox();
    await page.waitForTimeout(1050);
    const cameraBefore = await page.evaluate(() => window.__room.cam());
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 6 }); await page.mouse.up();
    expect(await page.evaluate(() => window.__room.cam())).not.toEqual(cameraBefore);
    await page.keyboard.press("Escape");
    await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await page.waitForFunction((height) => document.querySelector("#stage canvas").height === height, before.canvas[1]);
    expect(await page.evaluate(() => ({ room: document.querySelector(".room").getBoundingClientRect().height, overflow: getComputedStyle(document.documentElement).overflow, toolbarHidden: document.querySelector("#roomToolbar").hidden, panelHidden: document.querySelector("#panel").hidden }))).toEqual({ room: before.room, overflow: "visible", toolbarHidden: before.toolbarHidden, panelHidden: before.panelHidden });
    await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="tech"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/mood=tech/);
    await immersiveShot(page, "portrait-after");
    expect(errors).toEqual([]);
  });

  test("landscape, rotation, browser back, and desktop visibility", async ({ page }) => {
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(`${PAGE}?lang=en&mood=golden`);
    await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
    await immersiveShot(page, "landscape-before");
    await expect(page.locator("#immersiveEnter")).toBeVisible();
    await page.locator("#immersiveEnter").click();
    await expect(page.locator("#immersiveExit")).toBeVisible();
    await page.waitForFunction(() => document.querySelector("#stage canvas").width === 1266);
    expect(await page.evaluate(() => ({ room: [document.querySelector(".room").clientWidth, document.querySelector(".room").clientHeight], canvas: [document.querySelector("#stage canvas").width, document.querySelector("#stage canvas").height], overflow: document.documentElement.scrollWidth - innerWidth }))).toEqual({ room: [844, 390], canvas: [1266, 585], overflow: 0 });
    await immersiveShot(page, "landscape-full-golden");
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForFunction(() => document.querySelector("#stage canvas").height === 1266);
    await expect(page.locator(".room")).toHaveClass(/is-immersive/);
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForFunction(() => document.querySelector("#stage canvas").width === 1266);
    await page.locator('#immersiveControls button[data-key="tech"]').click();
    await immersiveShot(page, "landscape-full-night");
    await page.goBack(); await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await immersiveShot(page, "landscape-after");
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("#immersiveEnter"), "the full-screen button shows on desktop too (2026-11-17)").toBeVisible();
    await expect(page.locator("#panelToggle")).toBeVisible();
    await immersiveShot(page, "desktop-1440");
    expect(errors).toEqual([]);
  });

  test("guide robot and immersive door work together", async ({ page }) => {
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?lang=zh`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
    await page.locator("#immersiveEnter").click();
    await page.waitForTimeout(2500); // let the existing opening camera drift settle before projecting the guide robot
    await page.evaluate(() => window.__room.faceDoorWall());
    const robot = await page.evaluate(() => window.__room.guideRobot());
    const box = await page.locator("#stage canvas").boundingBox();
    await page.mouse.click(box.x + (robot.ndc.x + 1) / 2 * box.width, box.y + (1 - robot.ndc.y) / 2 * box.height);
    await expect.poll(() => page.evaluate(() => window.__room.guideRobot().bubble)).toBe(true);
    const bubble = await page.locator("#robotBubble").boundingBox();
    expect(bubble.x).toBeGreaterThanOrEqual(0); expect(bubble.y).toBeGreaterThanOrEqual(0);
    // Since the shared travel chooser (#700) the door opens a "where to?" list; Room 02 is the bedroom route.
    await page.locator("#immersiveDoor").click();
    await page.locator(".travel-door-card").filter({ hasText: "Room 02" }).getByRole("button", { name: "推開那扇門" }).click();
    await expect(page).toHaveURL(/\/bedroom\/\?.*from=room01/, { timeout: 20000 });
    await page.goBack();
    await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    expect(errors).toEqual([]);
  });

  test("Room 02 arrival remains a normal page after immersive back", async ({ page }) => {
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?lang=zh&from=room02`);
    await page.waitForFunction(() => window.__room);
    await page.waitForTimeout(3200); // the existing walk-in lasts 2.8 s and may finish before Playwright begins polling
    expect(await page.evaluate(() => window.__room.returnArrival())).toMatchObject({ active: false, controlsEnabled: true, doorOpen: false });
    await page.locator("#immersiveEnter").click(); await page.goBack();
    await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
    await expect(page).toHaveURL(/from=room02/);
    expect(errors).toEqual([]);
  });
});

test.describe("Room 01 postcard in-app browser", () => {
  test("standard browser keeps the direct postcard download", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      await page.goto(`${PAGE}?lang=zh&mood=rain`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
      const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "存成明信片", exact: true }).click()]);
      expect(download.suggestedFilename()).toBe("ROOMVERSE-3D-插畫明信片.webp");
      await expect(page.locator(".postcard-preview")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally { await context.close(); }
  });

  test("WeChat-style UA shows the Chinese preview; close, Escape, and browser back preserve room history", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 MicroMessenger/8.0.50" });
    const page = await context.newPage(), errors = []; let downloads = 0;
    page.on("pageerror", (error) => errors.push(error.message)); page.on("download", () => downloads++);
    try {
      await page.goto(`${PAGE}?lang=zh&mood=rain`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
      const save = page.getByRole("button", { name: "存成明信片", exact: true });
      await save.click();
      const dialog = page.getByRole("dialog", { name: "明信片已準備好" });
      await expect(dialog).toBeVisible(); await expect(dialog.getByText("長按圖片即可儲存到相簿")).toBeVisible();
      await expect(dialog.getByText("或點右上角「⋯」選「在瀏覽器開啟」後再按存成明信片")).toBeVisible();
      await expect(dialog.locator("img")).toHaveAttribute("src", /^blob:/);
      await expect.poll(() => dialog.locator("img").evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      const geometry = await page.evaluate(() => { const o = document.querySelector(".postcard-preview").getBoundingClientRect(), d = document.querySelector(".postcard-preview__dialog").getBoundingClientRect(); return { viewport: [innerWidth, innerHeight], overlay: [o.left, o.top, o.right, o.bottom], dialog: [d.left, d.top, d.right, d.bottom], pageOverflow: document.documentElement.scrollWidth - innerWidth, z: Number(getComputedStyle(document.querySelector(".postcard-preview")).zIndex) }; });
      expect(geometry.overlay).toEqual([0, 0, geometry.viewport[0], geometry.viewport[1]]);
      expect(geometry.dialog[0]).toBeGreaterThanOrEqual(0); expect(geometry.dialog[2]).toBeLessThanOrEqual(geometry.viewport[0]); expect(geometry.pageOverflow).toBe(0); expect(geometry.z).toBeGreaterThan(50);
      await postcardShot(page, "zh-preview-390x844");
      await dialog.getByRole("button", { name: "關閉明信片預覽" }).click(); await expect(dialog).toHaveCount(0);
      await save.click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("Escape"); await expect(page.getByRole("dialog")).toHaveCount(0);
      await save.click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.goBack(); await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page).toHaveURL(/mood=rain/);
      await page.locator("#immersiveEnter").click(); await expect(page.locator(".room")).toHaveClass(/is-immersive/);
      await page.goBack(); await expect(page.locator(".room")).not.toHaveClass(/is-immersive/); await expect(page).toHaveURL(/mood=rain/);
      expect(downloads).toBe(0); expect(errors).toEqual([]);
    } finally { await context.close(); }
  });

  test("Meta-style UA shows the English preview and backdrop closes it", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/467.0.0.50.100;]" });
    const page = await context.newPage(), errors = []; let downloads = 0;
    page.on("pageerror", (error) => errors.push(error.message)); page.on("download", () => downloads++);
    try {
      await page.goto(`${PAGE}?lang=en&mood=rain`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
      await page.getByRole("button", { name: "Save as a postcard", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "Your postcard is ready" });
      await expect(dialog).toBeVisible(); await expect(dialog.getByText("Press and hold the picture to save it to your photos")).toBeVisible();
      await expect(dialog.getByText(/tap “⋯” in the upper-right menu/i)).toBeVisible();
      await postcardShot(page, "en-preview-390x844");
      await page.locator(".postcard-preview").click({ position: { x: 4, y: 4 } }); await expect(dialog).toHaveCount(0);
      expect(downloads).toBe(0); expect(errors).toEqual([]);
    } finally { await context.close(); }
  });
});

for (const dpr of [2, 3]) {
  test(`mobile renderer keeps antialiasing and caps DPR at 1.5 on DPR ${dpr}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr });
    const page = await context.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=zh&mood=rain`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    const render = await page.locator("#stage canvas").evaluate((canvas) => ({
      antialias: canvas.getContext("webgl2")?.getContextAttributes()?.antialias,
      ratio: canvas.width / canvas.clientWidth,
      dpr: devicePixelRatio,
    }));
    expect(render.antialias).toBe(true);
    expect(render.dpr).toBe(dpr);
    expect(render.ratio).toBeCloseTo(1.5, 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await context.close();
  });
}
for (const height of [844, 740]) {
  test(`English phone at 390x${height}: entry and both view buttons fit the first screen`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height });
    await page.goto(`${PAGE}?lang=en`);
    const entry = await page.locator("#enter").boundingBox();
    expect(entry.y + entry.height).toBeLessThanOrEqual(height);
    expect(entry.height).toBeGreaterThanOrEqual(44);
    const sizes = await page.evaluate(() => ({ stage: document.querySelector("#stage").getBoundingClientRect().height, poster: document.querySelector("#poster").getBoundingClientRect().height }));
    expect(sizes.stage).toBe(sizes.poster);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    await page.evaluate(() => scrollTo(0, 0));
    for (const selector of [".camera-window", ".camera-tv"]) {
      const button = await page.locator(selector).boundingBox();
      expect(button.y + button.height).toBeLessThanOrEqual(height);
      expect(button.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
const storyRooms = {
  rain: { zh: "加班到十點，外面下著雨。", en: "Working late; rain is falling outside.", wall: "sand", rug: "ivory", curtain: "linen", print: "rain" },
  chic: { zh: "明早要簡報，想先把自己整理好。", en: "A presentation tomorrow; she wants to feel ready.", wall: "original", rug: "ivory", curtain: "rose", print: "hills" },
  family: { zh: "週末，兩個孩子和長輩都要來。", en: "The family is coming over this weekend.", wall: "sand", rug: "stripe", curtain: "sage", print: "hills" },
  tech: { zh: "在家寫到半夜，只想要安靜。", en: "Working from home past midnight, they need quiet.", wall: "mist", rug: "stripe", curtain: "linen", print: "moon" },
  tv: { zh: "週五晚上，只想窩著追劇。", en: "Friday night, and she wants nothing but the sofa and a good series.", wall: "sand", rug: "ivory", curtain: "linen", print: "moon", view: "tv" },
};

for (const width of [390, 1440]) {
  test(`closed interior door at ${width}px: clear of furniture, skirting stops at the frame, postcard downloads`, async ({ page }, testInfo) => {
    expect((await stat("public/prototype/roomverse-3d/tex/door-oak-v1.webp")).size).toBeLessThan(120000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const requests = [], errors = [];
    page.on("request", (r) => { if (r.url().endsWith("door-oak-v1.webp")) requests.push(r.url()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${PAGE}?lang=zh&mood=rain`);
    expect(requests).toHaveLength(0);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    expect(await page.evaluate(() => window.__room.loadDoorTexture())).toBe(true);
    await page.evaluate(() => window.__room.setOrbitAngle(270));
    const door = await page.evaluate(() => window.__room.roomDoor());
    expect(door.collisions).toEqual([]);
    expect(door.bounds.max[1]).toBeCloseTo(2.1);
    expect(door.bounds.min[1]).toBeCloseTo(0);
    expect(door.leaf.min[1]).toBeLessThan(.01);
    expect(door.bounds.max[2] - door.bounds.min[2]).toBeCloseTo(1.05);
    expect(door.skirting[0].max[2]).toBeCloseTo(door.bounds.min[2]);
    expect(door.skirting[1].min[2]).toBeCloseTo(door.bounds.max[2]);
    for (const wall of ["original", "pine", "stripe", "botanical"]) {
      await page.evaluate((value) => window.__room.set("wall", value), wall);
      expect((await page.evaluate(() => window.__room.roomDoor())).textureLoaded).toBe(true);
    }
    expect(await page.evaluate(() => window.__room.tableLampLighting().lightCount)).toBe(7);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (await page.locator("#panelToggle").isVisible()) await page.locator("#panelToggle").click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "存成明信片", exact: true }).click()]);
    const file = testInfo.outputPath(`door-postcard-${width}.webp`);
    await download.saveAs(file);
    const art = await readFile(file);
    expect(art.toString("ascii", 0, 4)).toBe("RIFF");
    expect(art.toString("ascii", 8, 12)).toBe("WEBP");
    expect(errors).toEqual([]);
  });
}

test("a failed door texture keeps the door and the room usable", async ({ page }) => {
  await page.route("**/door-oak-v1.webp", (route) => route.abort());
  await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  expect(await page.evaluate(() => window.__room.loadDoorTexture())).toBe(false);
  expect((await page.evaluate(() => window.__room.roomDoor())).textureLoaded).toBe(false);
  await page.evaluate(() => window.__room.set("mood", "family"));
  await expect(page.locator("#status")).toBeHidden();
  expect((await page.evaluate(() => window.__room.roomDoor())).collisions).toEqual([]);
});

for (const width of [390, 1440]) {
  test(`console details at ${width}px: delayed image, grounded objects and no collisions`, async ({ page }) => {
    expect((await stat("public/prototype/roomverse-3d/tex/console-art-river-v1.webp")).size).toBeLessThan(100000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.addInitScript(() => { window.requestIdleCallback = () => 1; });
    const requests = [], errors = [];
    page.on("request", (r) => { if (r.url().endsWith("console-art-river-v1.webp")) requests.push(r.url()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
    expect(requests).toHaveLength(0);
    await page.locator("#enter").click(); await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    expect(requests).toHaveLength(0);
    expect((await page.evaluate(() => window.__room.consoleDetails())).ready).toBe(false);
    if (await page.locator("#panelToggle").isVisible()) await page.locator("#panelToggle").click();
    await page.locator(".camera-tv").click();
    await page.waitForFunction(() => window.__room.consoleDetails().ready, null, { timeout: 30000 });
    const details = await page.evaluate(() => window.__room.consoleDetails());
    expect(details.artLoaded).toBe(true); expect(details.collisions).toEqual([]);
    expect(details.objects.map((o) => o.name)).toEqual(["console-decor-frame", "console-decor-books", "console-decor-tray", "tv-wall-speakers"]);
    for (const obj of details.objects) {
      expect(obj.min[1]).toBeCloseTo(.59, 4);
      expect(obj.max[1]).toBeLessThan(1.285); // below the TV's existing lower light strip
      expect(obj.min[0]).toBeGreaterThan(-1.025); expect(obj.max[0]).toBeLessThan(1.025);
      expect(obj.min[2]).toBeGreaterThan(1.88); expect(obj.max[2]).toBeLessThan(2.28);
    }
    expect(requests).toHaveLength(1);
    expect(await page.evaluate(() => window.__room.tableLampLighting().lightCount)).toBe(7);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => { const card = window.__room.postcard(); return card.width > 0 && card.height > 0; })).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("Room 01 the TV is an 80 inch one, hung clear of the speakers and inside the panel and the console", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&mood=golden&view=tv`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room?.consoleDetails().ready, null, { timeout: 60000 });
  const { tv, speakers } = await page.evaluate(() => ({ tv: window.__room.tvScreen(), speakers: window.__room.consoleDetails().speakers }));
  expect(Math.hypot(tv.w, tv.h) / .0254).toBeCloseTo(80, 1);
  expect(tv.w / tv.h).toBeCloseTo(16 / 9, 3);
  const width = tv.w + tv.border * 2, bottom = tv.y - tv.h / 2 - tv.border, top = tv.y + tv.h / 2 + tv.border;
  expect(width, "narrower than the console").toBeLessThan(2.05);
  expect(bottom - .02 - speakers.max[1], "the light under it clears the speakers").toBeGreaterThan(.06);
  expect(top, "below the shelf tops").toBeLessThan(2.17);
  expect(tv.y, "near eye level, not above the visitor's head").toBeLessThan(1.6);
});

test("console picture failure still leaves all solid decor objects", async ({ page }) => {
  await page.route("**/console-art-river-v1.webp", (route) => route.abort());
  await page.goto(`${PAGE}?lang=zh&mood=rain`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  expect(await page.evaluate(() => window.__room.loadConsoleDecor())).toBe(true);
  const details = await page.evaluate(() => window.__room.consoleDetails());
  expect(details.artLoaded).toBe(false); expect(details.objects).toHaveLength(4); expect(details.collisions).toEqual([]);
});

test("TV wall uses four small painted maps, independent repeats, and consistent grain on thin boards", async ({ page }) => {
  const files = ["tv-oak-v1.webp", "tv-door-v1.webp", "tv-frame-v1.webp", "tv-backing-v1.webp"];
  const bytes = await Promise.all(files.map((file) => stat(`public/prototype/roomverse-3d/tex/${file}`).then((s) => s.size)));
  expect(bytes.reduce((sum, size) => sum + size, 0)).toBeLessThanOrEqual(150000);
  const requests = [];
  page.on("request", (request) => { if (files.some((file) => request.url().endsWith(file))) requests.push(request.url()); });
  await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
  expect(requests).toEqual([]); // keep the poster-first gate
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room?.tvWallTexturesReady(), null, { timeout: 60000 });
  const meshes = await page.evaluate(() => window.__room.tvWallTextures());
  const painted = meshes.filter((m) => files.includes(m.file));
  expect(new Set(painted.map((m) => m.file))).toEqual(new Set(files));
  expect(painted).toHaveLength(20);
  expect(new Set(painted.map((m) => m.mapId)).size).toBe(painted.length);
  expect(new Set(painted.map((m) => m.materialId)).size).toBe(painted.length);
  expect(requests).toHaveLength(4); // clones share the loaded image, not mutable repeat state
  for (const mesh of painted) {
    expect(mesh.colorSpace).toBe("srgb"); expect(mesh.anisotropy).toBe(8);
  }
  const board = painted.find((m) => m.name === "tv-shelf-board");
  expect(board.repeat[0]).toBeCloseTo(.62 / .8);
  expect(board.repeat[1]).toBeCloseTo(.035 / .8);
  expect(board.faces[0].repeat[0]).toBeCloseTo(.135 / .8); // short end
  expect(board.faces[2].repeat[1]).toBeCloseTo(.135 / .8); // top depth
  const console = painted.find((m) => m.name === "tv-console");
  expect(console.repeat[0]).toBeCloseTo(2.05 / .8);
  expect(console.repeat).not.toEqual(board.repeat);
  expect(await page.evaluate(() => window.__room.tableLampLighting().lightCount)).toBe(7);
});

test("regular entry paints before TV textures; the TV button loads them together", async ({ page }) => {
  const files = ["tv-oak-v1.webp", "tv-door-v1.webp", "tv-frame-v1.webp", "tv-backing-v1.webp"];
  const requests = [];
  page.on("request", (request) => { if (files.some((file) => request.url().endsWith(file))) requests.push(request.url()); });
  await page.addInitScript(() => {
    window.__roomIdleCallbacks = [];
    window.requestIdleCallback = (callback) => { window.__roomIdleCallbacks.push(callback); return window.__roomIdleCallbacks.length; };
  });
  await page.goto(`${PAGE}?lang=zh&mood=tv`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room && document.querySelector("#stage canvas"), null, { timeout: 60000 });
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => window.__room.tvWallTexturesReady())).toBe(false);
  const before = await page.evaluate(() => window.__room.tvWallTextures().filter((m) => m.file?.startsWith("tv-") && m.loaded).length);
  expect(before).toBe(0);
  if (await page.locator("#panelToggle").isVisible()) await page.locator("#panelToggle").click();
  await page.locator(".camera-tv").click();
  await page.waitForFunction(() => window.__room?.tvWallTexturesReady(), null, { timeout: 60000 });
  const meshes = await page.evaluate(() => window.__room.tvWallTextures().filter((m) => m.file?.startsWith("tv-")));
  expect(meshes).toHaveLength(20);
  expect(meshes.every((mesh) => mesh.loaded)).toBe(true);
  expect(requests).toHaveLength(4);
});

test("regular entry loads TV textures after the room reaches an idle period", async ({ page }) => {
  const files = ["tv-oak-v1.webp", "tv-door-v1.webp", "tv-frame-v1.webp", "tv-backing-v1.webp"];
  const requests = [];
  page.on("request", (request) => { if (files.some((file) => request.url().endsWith(file))) requests.push(request.url()); });
  await page.goto(`${PAGE}?lang=zh&mood=rain`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__room?.tvWallTexturesReady(), null, { timeout: 20000 });
  expect(requests).toHaveLength(4);
});

for (const width of [390, 1440]) {
  for (const lang of ["zh", "en"]) {
    test(`${lang} at ${width}px: poster first, then the room loads and the choices work`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      const glb = [];
      page.on("request", (r) => { if (r.url().endsWith(".glb") || r.url().includes("three.module")) glb.push(r.url()); });
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`${PAGE}?lang=${lang}`);
      await expect(page.locator("#home")).toHaveAttribute("href", `/?lang=${lang}`);
      await expect(page.locator("#enter")).toBeVisible();
      await expect(page.locator("#title")).toHaveText(lang === "zh" ? "台北，傍晚六點。" : "Taipei at Dusk");
      await expect(page.locator(".place")).toContainText("2027");
      await expect(page.locator("#lead")).toContainText(lang === "zh" ? "挑張唱片" : "Put on a record");
      await expect(page.locator("#lead")).toContainText(lang === "zh" ? "點下方進客廳" : "Enter the living room below");
      expect(glb, "nothing heavy loads before the visitor asks").toEqual([]);
      const note = await page.locator("#note").textContent();
      expect(note).toContain(lang === "zh" ? "插畫示意" : "Illustrated study");

      await page.locator("#enter").click();
      await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
      await expect(page.locator("#lead")).toContainText(lang === "zh" ? "拖一下轉動房間，或點「看電視牆」" : "Drag to turn the room, or tap ‘Turn to the TV wall’");
      await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
      await expect(page.locator("#panel")).toBeVisible();
      await expect(page.locator("#stage canvas")).toBeVisible();
      await expect(page.locator("#lead")).toContainText(lang === "zh" ? "點窗邊的小機器人" : "Tap the robot by the window");
      await expect(page.locator("#title")).toHaveText(lang === "zh" ? "大安的客廳" : "A living room in Da’an");
      // Twelve models on entry: the nine of the first rooms, the coffee mug (#517), the campus backpack and the popcorn bowl. The beige clogs (336 KB) are fetched only when the camera turns to the door wall (roomverse-entry-props.spec.js). Named, so the next one is a deliberate edit here and not a surprise count.
      expect(glb.filter((u) => u.endsWith(".glb")).map((u) => u.split("/").pop()).sort()).toEqual(["campus-backpack-v2", "coffee-table", "floor-lamp", "laptop", "low-chair", "mug-v1", "plant", "robot", "room01-popcorn-bowl-v2", "side-table", "sofa", "table-lamp"].map((n) => `${n}.glb`));
      expect(glb.some((url) => url.endsWith("/low-chair.glb"))).toBe(true);
      expect(glb.some((url) => url.endsWith("/low-chair-hy21.glb"))).toBe(false);

      const groups = page.locator("#panel .opts");
      await expect(groups).toHaveCount(6);
      for (const [g, i] of [[0, 1], [1, 3], [2, 2], [3, 2], [4, 1], [5, 1]]) {
        const button = groups.nth(g).locator("button").nth(i);
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("switching language updates the page text and the home link", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#lang").click();
  await expect(page.locator("#home")).toHaveAttribute("href", "/?lang=en");
  await expect(page.locator("#title")).toHaveText("Taipei at Dusk");
});

test("Feeling First links restore six story-matched ROOMVERSE presets at 390px", async ({ page }) => {
  await mkdir("test-results/fu-to-roomverse-scenes", { recursive: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [who, preset] of Object.entries(storyRooms)) {
    await page.goto(`/prototype/feeling-to-room/?lang=zh`);
    const cardStory = await page.locator(`[data-mood="${who}"] .mood-copy span`).textContent();
    expect(cardStory).toBe(preset.zh);
    const query = new URLSearchParams({ lang: "zh", mood: who, wall: preset.wall, rug: preset.rug, curtain: preset.curtain, print: preset.print, ...(preset.view ? { view: preset.view } : {}), from: "fu", who });
    await page.goto(`${PAGE}?${query}`);
    await expect(page.locator("#originHint")).toBeVisible();
    await expect(page.locator("#originStory")).toHaveText(`這個房間來自「先有fu，再有家」：${preset.zh}`);
    await expect(page.locator("#originBack")).toHaveAttribute("href", "/prototype/feeling-to-room/?lang=zh");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (who === "rain") {
      await page.locator("#originClose").focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#originHint")).toBeHidden();
      await page.reload();
    }
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    const groups = page.locator("#panel .opts");
    for (const [group, key] of [[0, who], [1, preset.wall], [2, preset.rug], [3, preset.curtain], [4, preset.print]]) {
      await expect(groups.nth(group).locator(`button[data-key="${key}"]`)).toHaveAttribute("aria-pressed", "true");
    }
    if (who === "tv") {
      await expect(page).toHaveURL(/mood=tv/);
      await expect(page).toHaveURL(/view=tv/);
      await expect(page.locator(".camera-tv")).toHaveAttribute("aria-pressed", "true");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator("#stage").screenshot({ path: `test-results/fu-to-roomverse-scenes/zh-${who}.png` });
    if (who === "rain") {
      await groups.nth(2).locator('button[data-key="medallion"]').click();
      await expect(page).toHaveURL(/from=fu/);
      await expect(page).toHaveURL(/who=rain/);
      await expect(page).toHaveURL(/mood=rain/);
    }
  }
  expect(errors).toEqual([]);
});

test("the English story-origin prompt matches all six stories; ordinary and invalid entries stay unchanged", async ({ page }) => {
  await mkdir("test-results/fu-to-roomverse-scenes", { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [who, preset] of Object.entries(storyRooms)) {
    await page.goto(`/prototype/feeling-to-room/?lang=en`);
    const cardStory = await page.locator(`[data-mood="${who}"] .mood-copy span`).textContent();
    expect(cardStory).toBe(preset.en);
    const query = new URLSearchParams({ lang: "en", mood: who, wall: preset.wall, rug: preset.rug, curtain: preset.curtain, print: preset.print, ...(preset.view ? { view: preset.view } : {}), from: "fu", who });
    await page.goto(`${PAGE}?${query}`);
    await expect(page.locator("#originHint")).toBeVisible();
    await expect(page.locator("#originStory")).toHaveText(`This room comes from “Feeling First”: ${preset.en}`);
    await expect(page.locator("#originBack")).toHaveAttribute("href", "/prototype/feeling-to-room/?lang=en");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator("#originHint").screenshot({ path: `test-results/fu-to-roomverse-scenes/en-${who}-hint.png` });
  }
  await page.goto(`${PAGE}?lang=zh&mood=slow&wall=original&rug=ivory&curtain=linen&print=hills`);
  await expect(page.locator("#originHint")).toBeHidden();
  await page.goto(`${PAGE}?lang=zh&mood=rain&from=fu&who=unknown`);
  await expect(page.locator("#originHint")).toBeHidden();
});

test("ROOMVERSE 3D is promoted to Showcase (no longer in Garage) and links in the visitor's language", async ({ page }) => {
  await page.goto("/?lang=en");
  await expect(page.locator('#garage a[href^="/prototype/roomverse-3d/"]')).toHaveCount(0);
  const link = page.locator('#showcase a[href^="/prototype/roomverse-3d/"]').first();
  await expect(link).toHaveAttribute("href", "/prototype/roomverse-3d/?from=home&lang=en");
});

test("homepage Showcase: ROOMVERSE 3D is a formal work with its tag, cover and a link in the visitor's language", async ({ page }) => {
  for (const [lang, title, tag] of [["zh", "一間房，一種光。", "ROOMVERSE · 四間房"], ["en", "One room, one light.", "ROOMVERSE · Four rooms"]]) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}#showcase`);
      const card = page.locator("#showcase article", { hasText: title });
      await expect(card).toHaveCount(1);
      await expect(card).toContainText(tag);
      await expect(card.locator("a").first()).toHaveAttribute("href", `/prototype/roomverse-3d/?from=home&lang=${lang}`);
      const img = card.locator('img[src*="gallery/assets/roomverse-taipei-101-mobile.webp"]');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth)).toBe(800);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test("homepage Showcase: ROOMVERSE 3D is the first card, with Trade Street beside it", async ({ page }) => {
  for (const [lang, title, next] of [["zh", "一間房，一種光。", "貿易街"], ["en", "One room, one light.", "Trade Street"]]) {
    await page.goto(`/?lang=${lang}#showcase`);
    await expect(page.locator("#showcase article").nth(0)).toContainText(title);
    await expect(page.locator("#showcase article").nth(1)).toContainText(next);
    await expect(page.locator("#showcase article").nth(0).locator("a").first()).toHaveAttribute("href", `/prototype/roomverse-3d/?from=home&lang=${lang}`);
  }
});

test("each feeling shows one line on why the pairing works, and it follows the feeling and the language", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  const why = page.locator("#panel .why");
  await expect(why).toHaveCount(1);
  // The room opens in golden hour, and the feeling group starts with one extra button, so a position no longer names a feeling: pick each one by its key.
  await expect(why).toContainText("夕陽");
  await page.locator('#panel .opts').first().locator('button[data-key="rain"]').click();
  await expect(why).toContainText("宅在家裡一天也很舒服");
  await page.locator('#panel .opts').first().locator('button[data-key="tech"]').click();
  await expect(why).toContainText("冷色燈帶");
  await page.locator("#lang").click();
  await expect(why).toContainText("cool LED wash");
});

test("the room lives in the address: a shared link opens the same choices, clicks update it, unknown values are ignored", async ({ page }) => {
  await page.goto(`${PAGE}?lang=en&mood=tech&wall=botanical&rug=medallion&curtain=clay&print=moon&bogus=1`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  const pressed = (g) => page.locator("#panel .opts").nth(g).locator('button[aria-pressed="true"]');
  await expect(pressed(0)).toHaveText("Light-tech homebody");
  await expect(pressed(1)).toHaveText("Soft botanical wallpaper");
  await expect(pressed(2)).toHaveText("Classic medallion");
  await expect(pressed(3)).toHaveText("Terracotta");
  await expect(pressed(4)).toHaveText("Crescent moon");
  await page.locator("#panel .opts").nth(2).locator("button").nth(1).click();
  await expect(page).toHaveURL(/rug=ivory/);
  await expect(page).toHaveURL(/lang=en/);

  await page.goto(`${PAGE}?mood=nope&rug=<script>`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  await expect(pressed(0)).toHaveText("傍晚金色時光"); // unknown moods use the opening scene
  await expect(pressed(2)).toHaveText("藍米條紋");
});

test("new wall paints restore from the URL and work across all seven feelings", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=en&mood=rain&wall=mist`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__room.tvWallTexturesReady() && window.__room.consoleDetails().ready && window.__room.roomDoor().textureLoaded, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.getAttribute("aria-expanded") === "false") t.click(); });

  const groups = page.locator("#panel .opts");
  const moodButtons = groups.nth(0).locator("button[data-key]");
  const wallButtons = groups.nth(1).locator("button");
  const wallKeys = await wallButtons.evaluateAll((buttons) => buttons.map((button) => button.dataset.key));
  expect(new Set(wallKeys).size).toBe(wallKeys.length); // options are rendered from WALLS, without a frozen count
  expect(wallKeys).toContain("mist");
  expect(wallKeys).toContain("pine");
  expect(wallKeys.slice(wallKeys.indexOf("pine") + 1, wallKeys.indexOf("stripe"))).toEqual(["dusk", "wine"]);
  expect(wallKeys).toContain("dusk");
  expect(wallKeys).toContain("wine");
  await expect(wallButtons.filter({ hasText: "Dusk navy" })).toHaveAttribute("aria-pressed", "false");
  await expect(wallButtons.filter({ hasText: "Misty blue-grey" })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/wall=mist/);
  const postcardDetails = async () => page.evaluate(() => {
    const postcard = window.__room.postcard();
    const source = document.querySelector("#stage canvas");
    const strip = Math.round(Math.max(90, source.height * .16));
    const pad = Math.round(strip * .23), small = Math.round(strip * .17);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `500 ${small}px system-ui, "Noto Sans TC", sans-serif`;
    const labels = [...document.querySelectorAll("#panel .opts")].map((group) => group.querySelector('button[aria-pressed="true"]')?.textContent ?? "");
    const lines = [];
    for (const label of labels) {
      const last = lines.length - 1, candidate = last < 0 ? label : `${lines[last]}  ·  ${label}`;
      if (last >= 0 && ctx.measureText(candidate).width > postcard.width - pad * 2) lines.push(label);
      else if (last < 0) lines.push(label);
      else lines[last] = candidate;
    }
    return { labels, lines, available: postcard.width - pad * 2, widths: lines.map((line) => ctx.measureText(line).width) };
  });
  let postcard = await postcardDetails();
  expect(postcard.labels).toContain("Misty blue-grey");
  expect(postcard.lines.join(" · ")).toContain("Misty blue-grey");
  expect(Math.max(...postcard.widths)).toBeLessThanOrEqual(postcard.available);
  await page.reload();
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__room.tvWallTexturesReady() && window.__room.consoleDetails().ready && window.__room.roomDoor().textureLoaded, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.getAttribute("aria-expanded") === "false") t.click(); });
  await expect(page.locator('#panel .opts').nth(1).locator('button[data-key="mist"]')).toHaveAttribute("aria-pressed", "true");
  const paintRequests = [];
  const recordPaintRequest = (request) => paintRequests.push(request.url());
  page.on("request", recordPaintRequest);
  for (const key of ["dusk", "wine"]) {
    await page.locator("#panel .opts").nth(1).locator(`button[data-key="${key}"]`).click();
    await expect(page).toHaveURL(new RegExp(`wall=${key}`));
  }
  await page.waitForTimeout(250);
  page.off("request", recordPaintRequest);
  expect(paintRequests, "changing a solid wall paint should not request another runtime resource").toEqual([]);
  await page.locator('#panel .opts').nth(1).locator('button[data-key="mist"]').click();

  for (let mood = 0; mood < 7; mood++) {
    await moodButtons.nth(mood).click();
    for (const [key, name] of [["dusk", "Dusk navy"], ["wine", "Deep wine"]]) {
      const button = wallButtons.filter({ hasText: name });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(page).toHaveURL(new RegExp(`wall=${key}`));
    }
  }
  const pineButton = page.locator('#panel .opts').nth(1).locator('button[data-key="pine"]');
  await pineButton.click();
  await expect(page).toHaveURL(/wall=pine/);
  postcard = await postcardDetails();
  expect(postcard.labels).toContain("Deep pine");
  expect(postcard.lines.join(" · ")).toContain("Deep pine");
  expect(Math.max(...postcard.widths)).toBeLessThanOrEqual(postcard.available);
  await page.reload();
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.getAttribute("aria-expanded") === "false") t.click(); });
  await expect(page.locator('#panel .opts').nth(1).locator('button[data-key="pine"]')).toHaveAttribute("aria-pressed", "true");
  for (const [key, name] of [["dusk", "Dusk navy"], ["wine", "Deep wine"]]) {
    await page.locator('#panel .opts').nth(1).locator(`button[data-key="${key}"]`).click();
    await expect(page).toHaveURL(new RegExp(`wall=${key}`));
    await expect(page.locator('#panel .opts').nth(1).locator(`button[data-key="${key}"]`)).toHaveAttribute("aria-pressed", "true");
    postcard = await postcardDetails();
    expect(postcard.labels).toContain(name);
    expect(postcard.lines.join(" · ")).toContain(name);
    expect(Math.max(...postcard.widths)).toBeLessThanOrEqual(postcard.available);
    await page.reload();
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.getAttribute("aria-expanded") === "false") t.click(); });
    await expect(page.locator('#panel .opts').nth(1).locator(`button[data-key="${key}"]`)).toHaveAttribute("aria-pressed", "true");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const mobilePanel = await page.locator("#panel").evaluate((panel) => ({ scroll: panel.scrollHeight, client: panel.clientHeight, width: panel.scrollWidth, clientWidth: panel.clientWidth }));
  expect(mobilePanel.width).toBeLessThanOrEqual(mobilePanel.clientWidth);
  expect(mobilePanel.scroll).toBeLessThan(1180); // 1100 before the doorway-view button (2026-11-20) added one more full-width row on the phone
  const newWallLabels = await page.locator('#panel .opts').nth(1).locator('button[data-key="dusk"],button[data-key="wine"]').allTextContents();
  expect(newWallLabels.join(" ")).not.toMatch(/壁紙|wallpaper/i);
  // The shuffle picks index floor(random x n) among the other walls (the room is set to "original" first), so the fraction that lands on a key is derived from the key's place in
  // the list; the old fixed 0.6 and 0.7 meant dusk and wine only while the list was shorter (0.6 now lands on wine, in a list of twelve).
  const panelWalls = await page.locator('#panel .opts').nth(1).locator("button").evaluateAll((buttons) => buttons.map((button) => button.dataset.key));
  const shuffleWalls = panelWalls.filter((key) => key !== "original"); // every other wall, wallpapers included: that is the list the shuffle draws from
  for (const key of ["dusk", "wine"]) {
    const fraction = (shuffleWalls.indexOf(key) + 0.5) / shuffleWalls.length;
    await page.evaluate(() => window.__room.set("wall", "original"));
    await page.evaluate((value) => { const original = Math.random; Math.random = () => value; document.querySelector(".shuffle").click(); Math.random = original; }, fraction);
    await expect(page).toHaveURL(new RegExp(`wall=${key}`));
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("night paint visuals: two paints across representative moods, views, and screen sizes", async ({ page }) => {
  const output = "test-results/roomverse-night-wall-paints";
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=zh&mood=tv&wall=dusk`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__room.tvWallTexturesReady() && window.__room.consoleDetails().ready, null, { timeout: 60000 });
  const moods = ["tv", "rain", "family"];
  const views = [["window", 0], ["tv", 180], ["door", 270]];
  for (const viewport of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: viewport[0], height: viewport[1] });
    for (const paint of ["dusk", "wine"]) {
      for (const mood of moods) {
        await page.evaluate((value) => window.__room.set("mood", value), mood);
        for (const [view, angle] of views) {
          await page.evaluate(({ wall, degrees }) => { window.__room.set("wall", wall); window.__room.setOrbitAngle(degrees); }, { wall: paint, degrees: angle });
          await page.waitForTimeout(180);
          const canvas = page.locator("#stage canvas");
          await canvas.screenshot({ path: `${output}/${paint}-${mood}-${view}-${viewport[0]}.png` });
        }
      }
    }
  }
  for (const viewport of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: viewport[0], height: viewport[1] });
    for (const [mood, angle] of [["tv", 180], ["family", 0]]) {
      await page.evaluate(({ feeling, degrees }) => { window.__room.set("mood", feeling); window.__room.setOrbitAngle(degrees); }, { feeling: mood, degrees: angle });
      for (const wall of ["original", "pine", "dusk", "wine"]) {
        await page.evaluate((key) => window.__room.set("wall", key), wall);
        await page.waitForTimeout(180);
        await page.locator("#stage canvas").screenshot({ path: `${output}/palette-${mood}-${wall}-${viewport[0]}.png` });
      }
    }
  }
  const qa = "docs/qa/roomverse-tv-night-wall-paints";
  await mkdir(qa, { recursive: true });
  for (const [key, zhLabel, label] of [["dusk", "暮色深藍", "Dusk navy"], ["wine", "深酒紅", "Deep wine"]]) {
    await page.evaluate((wall) => { window.__room.set("wall", wall); window.__room.setOrbitAngle(0); }, key);
    const capturePostcard = () => page.evaluate(() => {
      const proto = CanvasRenderingContext2D.prototype, original = proto.fillText, labels = [];
      proto.fillText = function (text, ...args) { labels.push(String(text)); return original.call(this, text, ...args); };
      try { const canvas = window.__room.postcard(); return { data: canvas.toDataURL("image/png"), labels }; }
      finally { proto.fillText = original; }
    });
    const zh = await capturePostcard();
    expect(zh.labels.join(" ")).toContain(zhLabel);
    await writeFile(`${qa}/postcard-${key}-zh.png`, Buffer.from(zh.data.split(",")[1], "base64"));
    await page.locator("#lang").click();
    await expect(page.locator('#panel .opts').nth(1).locator(`button[data-key="${key}"]`)).toHaveText(label);
    const en = await capturePostcard();
    expect(en.labels.join(" ")).toContain(label);
    await writeFile(`${qa}/postcard-${key}-en.png`, Buffer.from(en.data.split(",")[1], "base64"));
    await page.locator("#lang").click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${output}/wall-options-390.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('#panel .opts').nth(1).locator('button[data-key="dusk"]')).toHaveText("暮色深藍");
  await expect(page.locator('#panel .opts').nth(1).locator('button[data-key="wine"]')).toHaveText("深酒紅");
});

test("new wall paint QA: all feelings, four responsive screenshots and the English first screen", async ({ page }) => {
  const output = "docs/qa/roomverse-small-fixes";
  const moodReview = "test-results/roomverse-small-fixes-mood-review";
  await mkdir(moodReview, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=en`);
  await expect(page.locator("#title")).toHaveText("Taipei at Dusk");
  await expect(page.locator('meta[property="og:description"]')).not.toHaveAttribute("content", /三種表情/);
  await page.screenshot({ path: `${output}/english-1440-first-screen.png` });
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.getAttribute("aria-expanded") === "false") t.click(); });

  const groups = page.locator("#panel .opts");
  const moodButtons = groups.nth(0).locator("button[data-key]");
  const wallButtons = groups.nth(1).locator("button");
  const moods = ["rain", "family", "tech", "chic", "slow", "golden", "tv"];
  for (let mood = 0; mood < moods.length; mood++) {
    await moodButtons.nth(mood).click();
    for (const [wallKey, wallName] of [["mist", "Misty blue-grey"], ["pine", "Deep pine"]]) {
      const button = wallButtons.filter({ hasText: wallName });
      await button.click();
      await page.waitForTimeout(650); // let mood-light transitions settle before visual review
      await page.locator("#stage").screenshot({ path: `${moodReview}/${moods[mood]}-${wallKey}-1440.png` });
    }
  }

  await moodButtons.nth(1).click(); // keep the required comparisons on the same bright, daytime feeling
  for (const [wallKey, wallName] of [["mist", "Misty blue-grey"], ["pine", "Deep pine"]]) {
    const button = wallButtons.filter({ hasText: wallName });
    await button.click();
    await page.waitForTimeout(650);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${output}/${wallKey}-390.png`, fullPage: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(100);
    await page.screenshot({ path: `${output}/${wallKey}-1440.png`, fullPage: true });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("粉領新貴風: a fourth feeling with its own line, plus a blush wall and a dusty rose curtain", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&mood=chic&wall=blush&curtain=rose`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  const pressed = (g) => page.locator("#panel .opts").nth(g).locator('button[aria-pressed="true"]');
  await expect(pressed(0)).toHaveText("粉領新貴風");
  await expect(pressed(1)).toHaveText("霧粉");
  await expect(pressed(3)).toHaveText("霧玫瑰");
  await expect(page.locator("#panel .why")).toContainText("咖啡館");
  await page.locator("#lang").click();
  await expect(pressed(0)).toHaveText("Chic city professional");
});

test("Slow Sunday: fifth mood restores from the URL, keeps its pairing note, and fits the postcard line", async ({ page }) => {
  const output = "docs/qa/roomverse-mood-slow";
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${PAGE}?lang=zh&mood=slow&wall=original&rug=ivory&curtain=linen&print=hills`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  const open = async () => page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); });
  await open();
  const moodButtons = page.locator("#panel .opts").nth(0).locator("button[data-key]");
  await expect(moodButtons).toHaveCount(7);
  await expect(moodButtons.nth(4)).toHaveText("週日午後慢慢過");
  await expect(moodButtons.nth(4)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#panel .why")).toHaveText("白天的光柔和又均勻，用淺木色、亞麻和一點深色收邊，房間就安靜下來，週日下午什麼都不用趕。");
  await expect(page).toHaveURL(/mood=slow/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const postcardFit = async () => page.evaluate(() => {
    const postcard = window.__room.postcard();
    const source = document.querySelector("#stage canvas");
    const baseStrip = Math.round(Math.max(90, source.height * .16));
    const pad = Math.round(baseStrip * .23), small = Math.round(baseStrip * .17);
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `500 ${small}px system-ui, "Noto Sans TC", sans-serif`;
    const labels = [...document.querySelectorAll("#panel .opts")].slice(0, 5).map((group) => group.querySelector('button[aria-pressed="true"]')?.textContent ?? "");
    const lines = [];
    for (const label of labels) {
      const last = lines.length - 1, candidate = last < 0 ? label : `${lines[last]}  ·  ${label}`;
      if (last >= 0 && ctx.measureText(candidate).width > postcard.width - pad * 2) lines.push(label);
      else if (last < 0) lines.push(label);
      else lines[last] = candidate;
    }
    const widths = lines.map((line) => ctx.measureText(line).width);
    return { measured: Math.max(...widths), available: postcard.width - pad * 2, lines };
  });
  expect((await postcardFit()).measured).toBeLessThanOrEqual((await postcardFit()).available);
  await page.screenshot({ path: `${output}/slow-zh-390.png`, fullPage: true });

  await page.locator("#lang").click();
  await expect(moodButtons.nth(4)).toHaveText("Slow Sunday");
  await expect(page.locator("#panel .why")).toHaveText("Soft, even daylight with pale wood, linen and one dark accent keeps the room calm, so a Sunday afternoon has nowhere to hurry to.");
  await page.screenshot({ path: `${output}/slow-en-390.png`, fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await postcardFit().then((fit) => fit.measured <= fit.available)).toBe(true);
  await page.screenshot({ path: `${output}/slow-en-1440.png`, fullPage: true });
  await page.locator("#lang").click();
  await expect(moodButtons.nth(4)).toHaveText("週日午後慢慢過");
  await page.screenshot({ path: `${output}/slow-zh-1440.png`, fullPage: true });

  for (const [index, mood] of [[0, "rain"], [1, "family"], [4, "slow"]]) {
    await moodButtons.nth(index).click();
    await page.waitForTimeout(250);
    await page.locator("#stage").screenshot({ path: `${output}/lighting-${mood}-zh-1440.png` });
  }
});

test("golden hour works in both languages, stays readable, and gives mobile shuffle a full row", async ({ page }) => {
  const output = "docs/qa/roomverse-golden-hour-v2";
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForTimeout(700);
  const moodGroup = page.locator('#panel .opts[aria-label="感覺"]');
  const goldenButton = moodGroup.locator('button[data-key="golden"]');
  await expect(moodGroup.locator("button[data-key]")).toHaveCount(7);
  await expect(goldenButton).toHaveText("傍晚金色時光");
  await expect(goldenButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#panel .why")).toContainText("低角度的夕陽");
  const shuffle = page.locator("#roomToolbar .shuffle");
  await expect(shuffle).toHaveAttribute("aria-label", "幫我隨機搭一間");
  await expect(moodGroup.locator(".mood-shuffle")).toHaveCount(0);
  expect(await shuffle.evaluate((button) => getComputedStyle(button).backgroundColor)).toBe("rgb(240, 212, 141)");
  expect((await shuffle.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator("#roomToolbar button")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `${output}/golden-390.png`, fullPage: true });
  const brightness = async () => page.evaluate(() => {
    const image = window.__room.postcard({ includeMood: false });
    const width = image.width, height = document.querySelector("#stage canvas").height;
    const data = image.getContext("2d").getImageData(0, 0, width, height).data;
    const step = Math.max(1, Math.floor(width / 120)); let total = 0, samples = 0, nearBlack = 0, nearWhite = 0;
    for (let y = step; y < height; y += step) for (let x = step; x < width; x += step) {
      const i = (y * width + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
      total += .2126 * r + .7152 * g + .0722 * b; samples++;
      if (Math.max(r, g, b) < 10) nearBlack++;
      if (Math.min(r, g, b) > 250) nearWhite++;
    }
    return { mean: total / samples, nearBlack: nearBlack / samples, nearWhite: nearWhite / samples };
  });
  const mobileBrightness = await brightness();
  expect(mobileBrightness.mean, JSON.stringify(mobileBrightness)).toBeGreaterThan(25);
  expect(mobileBrightness.mean, JSON.stringify(mobileBrightness)).toBeLessThan(225);
  expect(mobileBrightness.nearBlack, JSON.stringify(mobileBrightness)).toBeLessThan(.7);
  expect(mobileBrightness.nearWhite, JSON.stringify(mobileBrightness)).toBeLessThan(.3);
  for (const mood of ["rain", "slow"]) {
    await page.locator(`#panel .opts[aria-label="感覺"] button[data-key="${mood}"]`).click();
    await page.waitForTimeout(700);
    await page.locator("#stage").screenshot({ path: `${output}/${mood}-stage-390.png` });
  }
  await page.locator('#panel .opts button[data-key="golden"]').click();
  await page.waitForTimeout(700);
  await page.locator("#stage").screenshot({ path: `${output}/golden-stage-390.png` });
  await shuffle.click();
  await expect(page).toHaveURL(/mood=golden/);
  await expect(moodGroup.locator('button[data-key="golden"]')).toHaveAttribute("aria-pressed", "true");
  for (const [group, key] of [[1, "sand"], [2, "stripe"], [3, "linen"], [4, "hills"]]) {
    await page.locator("#panel .opts").nth(group).locator(`button[data-key="${key}"]`).click();
  }
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#roomToolbar button").filter({ hasText: "存成明信片" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("ROOMVERSE-3D-明信片.png");
  await page.locator("#lang").click();
  await expect(page.locator('#panel .opts[aria-label="Feeling"] button[data-key="golden"]')).toHaveText("Golden hour");
  await expect(page.locator("#panel .why")).toContainText("Low golden sunlight");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(700);
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t?.getAttribute("aria-expanded") === "false") t.click(); });
  await expect(page.locator('#panel .opts[aria-label="Feeling"] button[data-key="golden"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#panel .mood-shuffle")).toBeVisible();
  await expect(page.locator('#panel .opts[aria-label="Feeling"] button').first()).toHaveClass(/mood-shuffle/);
  await expect(page.locator("#panel .panel-shuffle")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `${output}/golden-1440.png`, fullPage: true });
  await page.locator("#stage").screenshot({ path: `${output}/golden-stage-1440.png` });
  const desktopBrightness = await brightness();
  expect(desktopBrightness.mean, JSON.stringify(desktopBrightness)).toBeGreaterThan(25);
  expect(desktopBrightness.mean, JSON.stringify(desktopBrightness)).toBeLessThan(225);
  expect(desktopBrightness.nearBlack, JSON.stringify(desktopBrightness)).toBeLessThan(.7);
  expect(desktopBrightness.nearWhite, JSON.stringify(desktopBrightness)).toBeLessThan(.3);
  for (const mood of ["rain", "slow"]) {
    await page.locator(`#panel .opts[aria-label="Feeling"] button[data-key="${mood}"]`).click();
    await page.waitForTimeout(700);
    await page.locator("#stage").screenshot({ path: `${output}/${mood}-stage-1440.png` });
  }
  expect(pageErrors).toEqual([]);
});

test("existing mood postcards keep the original one-line design when it fits and wrap only when needed", async ({ page }) => {
  const output = "docs/qa/roomverse-mood-slow";
  await mkdir(output, { recursive: true });
  for (const lang of ["zh", "en"]) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`${PAGE}?lang=${lang}&mood=rain&wall=original&rug=ivory&curtain=linen&print=hills`);
      await page.locator("#enter").click();
      await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
      await page.waitForTimeout(1900); // let the entry drift settle before comparing postcard pixels
      await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); });
      const moodButtons = page.locator("#panel .opts").first().locator("button[data-key]");
      for (let moodIndex = 0; moodIndex < 4; moodIndex++) {
        await moodButtons.nth(moodIndex).click();
        await page.waitForTimeout(120);
        const comparison = await page.evaluate((capture) => {
          const src = document.querySelector("#stage canvas"), current = window.__room.postcard();
          const w = src.width, h = src.height, strip = Math.round(Math.max(90, h * .16));
          const pad = Math.round(strip * .32), big = Math.round(strip * .26), small = Math.round(strip * .17);
          const labels = [...document.querySelectorAll("#panel .opts")].slice(0, 5).map((group) => group.querySelector('button[aria-pressed="true"]')?.textContent ?? "");
          const joined = labels.join("  ·  ");
          const before = document.createElement("canvas"); before.width = w; before.height = h + strip;
          const ctx = before.getContext("2d");
          ctx.drawImage(src, 0, 0); ctx.fillStyle = "#fbfaf6"; ctx.fillRect(0, h, w, strip);
          ctx.fillStyle = "#24302c"; ctx.font = `800 ${big}px system-ui, "Noto Sans TC", sans-serif`; ctx.textBaseline = "alphabetic";
          ctx.fillText("ROOMVERSE 3D", pad, h + pad + big * .8);
          ctx.fillStyle = "#5b665f"; ctx.font = `500 ${small}px system-ui, "Noto Sans TC", sans-serif`;
          ctx.fillText(joined, pad, h + strip - pad * .9);
          ctx.textAlign = "right"; ctx.fillText("paulstradecraft.com", w - pad, h + pad + big * .8);
          const beforePixels = ctx.getImageData(0, 0, w, h + strip).data;
          const afterPixels = current.getContext("2d").getImageData(0, 0, current.width, current.height).data;
          let changed = 0;
          for (let i = 0; i < beforePixels.length; i++) if (beforePixels[i] !== afterPixels[i]) changed++;
          const fit = ctx.measureText(joined).width <= w - pad * 2;
          if (capture) {
            const sheet = document.createElement("canvas"); sheet.width = w * 2; sheet.height = Math.max(before.height, current.height) + 42;
            const s = sheet.getContext("2d"); s.fillStyle = "#ecebe5"; s.fillRect(0, 0, sheet.width, sheet.height);
            s.fillStyle = "#24302c"; s.font = "600 18px system-ui, sans-serif"; s.fillText("BEFORE", 12, 26); s.fillText("AFTER", w + 12, 26);
            s.drawImage(before, 0, 42); s.drawImage(current, w, 42);
            sheet.id = "postcard-comparison"; sheet.style.cssText = "display:block;width:100%;height:auto;background:#ecebe5"; document.body.append(sheet);
          }
          return { fit, changed };
        }, moodIndex === 0);
        expect(comparison.fit, `${lang} ${width}px: fit the legacy single line`).toBe(width === 1440);
        if (comparison.fit) expect(comparison.changed, `${lang} ${width}px: old mood ${moodIndex} remains pixel-identical`).toBe(0);
        else expect(comparison.changed, `${lang} ${width}px: old mood ${moodIndex} wraps its overflowing line`).toBeGreaterThan(0);
        if (moodIndex === 0) {
          await page.locator("#postcard-comparison").screenshot({ path: `${output}/old-rain-${lang}-${width}-before-after.png` });
          await page.locator("#postcard-comparison").evaluate((el) => el.remove());
        }
      }
    }
  }
});

test("surprise me: one tap picks a new wall, rug, curtain and print, keeps the feeling, and updates the link", async ({ page }) => {
  await page.goto(`${PAGE}?lang=en&mood=tech&wall=original&rug=stripe&curtain=linen&print=hills`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForTimeout(1900);
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  await page.locator("#panel .shuffle").click();
  const url = new URL(page.url());
  expect(url.searchParams.get("mood")).toBe("tech");
  expect(url.searchParams.get("wall")).not.toBe("original");
  expect(url.searchParams.get("rug")).not.toBe("stripe");
  expect(url.searchParams.get("curtain")).not.toBe("linen");
  expect(url.searchParams.get("print")).not.toBe("hills");
  await expect(page.locator("#panel .opts").nth(0).locator('button[aria-pressed="true"]')).toHaveText("Light-tech homebody");
});

test("keyboard use: focus stays on the pressed button, the 3D view has a name, and a feeling change is announced", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t && t.offsetParent && t.getAttribute("aria-expanded") === "false") t.click(); }); // wide screens start with the options tucked away
  const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim());
  await page.locator('#panel .opts').first().locator('button[data-key="family"]').focus();
  await page.keyboard.press("Enter");
  expect(await focused()).toBe("Cozy family");
  await page.keyboard.press("Tab");
  expect(await focused()).toBe("未來輕科技宅男");
  await page.locator("#panel .shuffle").focus();
  await page.keyboard.press("Enter");
  expect(await focused()).toBe("幫我隨機搭一間");
  await expect(page.locator("#stage canvas")).toHaveAttribute("role", "img");
  await expect(page.locator("#stage canvas")).toHaveAttribute("aria-label", /3D/);
  await page.locator('#panel .opts').first().locator('button[data-key="tech"]').click();
  // Three live regions exist now (the robot bubble and the plant note joined the feeling announcer), so name the announcer: the visually hidden div that app.js appends next to the stage.
  await expect(page.locator('div[aria-live="polite"]:not(#plantNote)')).toContainText("冷色燈帶");
});

for (const width of [390, 1440]) {
  test(`table lamp at ${width}px: light and halo stay inside the shade through every mood and quarter turn`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=zh&mood=tv`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    const initial = await page.evaluate(() => window.__room.tableLampLighting());
    expect(initial.sourceInsideShade).toBe(true);
    expect(initial.closedLampCastsShadow).toBe(false); // the closed GLB must not trap its own bulb's light
    expect(initial.decay).toBe(2);
    expect(initial.lightCount).toBe(7); // the picture spot is added only when the left wall is built
    expect(initial.shadowNear).toBeLessThan(.1);
    expect(initial.source[1]).toBeGreaterThan(initial.shadeMin[1]);
    expect(initial.source[1]).toBeLessThan((initial.shadeMin[1] + initial.shadeMax[1]) / 2);
    for (const mood of ["rain", "family", "tech", "chic", "slow", "tv"]) {
      await page.evaluate((value) => window.__room.set("mood", value), mood);
      await page.waitForTimeout(650);
      for (const angle of [0, 90, 180, 270]) {
        await page.evaluate((value) => window.__room.setOrbitAngle(value), angle);
        const lighting = await page.evaluate(() => window.__room.tableLampLighting());
        expect(lighting.source).toEqual(initial.source);
        expect(lighting.halo).toEqual(lighting.source);
        expect(lighting.sourceInsideShade).toBe(true);
        const left = await page.evaluate(() => window.__room.leftWallArt());
        expect(lighting.lightCount).toBe(left.built ? 8 : 7);
        if (left.built) { expect(left.spot.castShadow).toBe(true); expect(left.spot.shadowMap).toBe(512); }
      }
    }
    expect(errors).toEqual([]);
  });
}

test("TV wall, 360-degree safe orbit, accessible view buttons, URL state, and window-facing postcard", async ({ page }) => {
  await mkdir("docs/qa/roomverse-tv-wall", { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForTimeout(1900);
  expect(await page.evaluate(() => window.__room.hasFrontWall())).toBe(true);
  expect(await page.evaluate(() => window.__room.hasTvWall())).toBe(true);
  await expect(page.locator("#panel .camera-heading")).toHaveText("轉換視角");
  await expect(page.locator(".camera-tv")).toHaveAttribute("aria-label", "看電視牆");
  await expect(page.locator(".camera-window")).toHaveAttribute("aria-label", "回到窗邊");
  expect(await page.locator(".camera-tv").evaluate((button) => Math.min(button.clientWidth, button.clientHeight))).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => window.__room.angle())).toBe(180);
  await page.locator("#stage").screenshot({ path: "docs/qa/roomverse-tv-wall/tv-wall-phone-390.png" });

  const limits = await page.evaluate(() => window.__room.orbitLimits());
  expect(limits.minRadius).toBeGreaterThan(0);
  expect(limits.maxRadius).toBeLessThanOrEqual(2.0);
  expect(limits.minAzimuth).toBe(-Infinity);
  expect(limits.maxAzimuth).toBe(Infinity);
  expect(limits.near).toBeLessThan(.1);
  for (const degrees of [0, 90, 180, 270, 360]) {
    const cam = await page.evaluate((angle) => window.__room.setOrbitAngle(angle), degrees);
    expect(cam[0]).toBeGreaterThan(-2.6); expect(cam[0]).toBeLessThan(2.6);
    expect(cam[1]).toBeGreaterThan(0); expect(cam[1]).toBeLessThan(2.7);
    expect(cam[2]).toBeGreaterThan(-2.2); expect(cam[2]).toBeLessThan(2.4);
  }

  await page.locator(".camera-window").focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.__room.angle())).toBe(0);
  await expect(page.locator(".camera-window")).toHaveAttribute("aria-pressed", "true");
  await expect(page).not.toHaveURL(/view=tv/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".camera-tv").focus(); await page.keyboard.press("Enter");
  expect(await page.evaluate(() => window.__room.angle())).toBe(180);
  await expect(page).toHaveURL(/view=tv/);
  await expect(page.locator(".camera-tv")).toHaveAttribute("aria-pressed", "true");

  const moodButtons = page.locator("#panel .opts").first().locator("button[data-key]");
  await expect(moodButtons).toHaveCount(7);
  for (const mood of ["rain", "family", "tech", "chic", "slow", "golden", "tv"]) {
    await page.locator("#panel .opts").first().locator(`button[data-key="${mood}"]`).click();
    await expect(page).toHaveURL(new RegExp(`mood=${mood}`));
    await expect(page).toHaveURL(/view=tv/);
  }
  await page.waitForLoadState("networkidle"); await page.waitForTimeout(1500); // the painted prints load as the feelings change; wait until the last one has arrived
  await page.evaluate(() => window.__room.freezeAmbient()); // the drifting dust would differ between two renders
  const windowPostcard = await page.evaluate(() => window.__room.postcard().toDataURL());
  await page.evaluate(() => window.__room.setOrbitAngle(0));
  const windowPostcardAtZero = await page.evaluate(() => window.__room.postcard().toDataURL());
  expect(windowPostcard).toBe(windowPostcardAtZero);
  await page.evaluate(() => window.__room.setOrbitAngle(180));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.goto(`${PAGE}?lang=en&mood=rain`); // legacy links without view remain window-facing
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.waitForTimeout(1900);
  expect(await page.evaluate(() => window.__room.angle())).toBe(0);
  await expect(page.locator(".camera-tv")).toHaveText("Turn to the TV wall");
  await expect(page.locator(".camera-window")).toHaveText("Back to the window");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("rug rotation and table mug stay grounded and clear in three moods", async ({ page }) => {
  await mkdir("docs/qa/room01-rug-mug", { recursive: true });
  const errors = [];
  const mugRequests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (request.url().endsWith("/bedroom/models/mug-v1.glb")) mugRequests.push(request.url()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  expect(mugRequests).toHaveLength(0);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room?.rugMugDetails(), null, { timeout: 60000 });
  const details = await page.evaluate(() => window.__room.rugMugDetails());
  const steamBefore = await page.evaluate(() => window.__room.coffeeMugSteamSample());
  await page.waitForTimeout(350);
  const steamAfter = await page.evaluate(() => window.__room.coffeeMugSteamSample());
  expect(steamBefore.visible).toBe(true);
  expect(steamAfter.time, "the wisp drifts").not.toBe(steamBefore.time);
  expect(details.rug.rotationY).toBeCloseTo(.0873, 4);
  expect(details.mug.vertices).toBe(862);
  expect(details.mug.triangles).toBe(1712);
  expect(details.mug.attached).toBe(true);
  expect(details.mug.colors).toEqual(["5b3826", "f1e5d1"]);
  expect(details.mugBaseY).toBeCloseTo(details.coffeeTopY, 4);
  expect(details.coffeeTable.surfaceYAtMug).not.toBeNull();
  expect(Math.abs(details.coffeeTable.surfaceYAtMug - details.mugBaseY)).toBeLessThan(.01);
  for (const axis of [0, 2]) {
    expect(details.mug.bounds.min[axis]).toBeGreaterThanOrEqual(details.coffeeTable.bounds.min[axis]);
    expect(details.mug.bounds.max[axis]).toBeLessThanOrEqual(details.coffeeTable.bounds.max[axis]);
  }
  expect(details.bookClearance.intersects).toBe(false);
  expect(details.laptopClearance.intersects).toBe(false);
  expect(details.sofaFrontSupport.outside, JSON.stringify({ sofaFront: details.sofaFrontSupport, coffeeTable: details.tableSupport })).toBe(0);
  expect(details.tableSupport.outside).toBe(0);
  expect(details.windowShadow).toEqual({ enabled: true, radius: 4, mapSize: [2048, 2048] });
  expect(mugRequests).toHaveLength(1);
  for (const [index, corner] of details.rug.corners.entries()) {
    expect(corner[0], `rug corner ${index} stays inside room width`).toBeGreaterThan(-2.6);
    expect(corner[0], `rug corner ${index} stays inside room width`).toBeLessThan(2.6);
    expect(corner[2], `rug corner ${index} stays inside room depth`).toBeGreaterThan(-2.2);
    expect(corner[2], `rug corner ${index} stays inside room depth`).toBeLessThan(2.4);
  }

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.evaluate(() => window.__room.setOrbitAngle(0));
    for (const mood of ["golden", "rain", "tv"]) {
      await page.evaluate((value) => window.__room.set("mood", value), mood);
      await page.waitForTimeout(350);
      await page.locator("#stage canvas").screenshot({ path: `docs/qa/room01-rug-mug/${mood}-${width}.png` });
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => window.__room.frameCoffeeMug());
  await page.locator("#stage canvas").screenshot({ path: "docs/qa/room01-rug-mug/mug-detail-1440.png" });
  expect(errors).toEqual([]);
});

test("all seven feelings show both views; tour stays inside and postcards keep the window angle", async ({ page }) => {
  const output = "docs/qa/roomverse-tv-wall";
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=en&mood=rain`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  await page.evaluate(() => { const t = document.getElementById("panelToggle"); if (t?.getAttribute("aria-expanded") === "false") t.click(); });
  const moods = ["rain", "family", "tech", "chic", "slow", "golden", "tv"];
  for (const mood of moods) {
    await page.locator("#panel .opts").first().locator(`button[data-key="${mood}"]`).click();
    await page.waitForTimeout(650);
    await page.evaluate(() => window.__room.setOrbitAngle(0));
    await page.locator("#stage").screenshot({ path: `${output}/${mood}-window-1440.png` });
    await page.evaluate(() => window.__room.setOrbitAngle(180));
    await page.locator("#stage").screenshot({ path: `${output}/${mood}-tv-wall-1440.png` });
  }
  await page.locator("#panel .opts").first().locator('button[data-key="tv"]').click(); await page.waitForTimeout(650);
  for (const degrees of [0, 90, 180, 270]) {
    await page.evaluate((angle) => window.__room.setOrbitAngle(angle), degrees);
    await page.locator("#stage").screenshot({ path: `${output}/orbit-${degrees}-1440.png` });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#panel .opts").first().locator('button[data-key="tv"]').click(); await page.waitForTimeout(650);
  for (const [view, angle] of [["window", 0], ["tv-wall", 180]]) {
    await page.evaluate((degrees) => window.__room.setOrbitAngle(degrees), angle);
    await page.screenshot({ path: `${output}/tv-${view}-390.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(`#panel .opts button[data-key="tv"]`).click();
  await page.locator(".camera-window").click();
  await expect.poll(() => page.evaluate(() => window.__room.angle())).toBe(0);
  const cameraBeforeTour = await page.evaluate(() => window.__room.cam());
  await page.locator(".director").click();
  await page.waitForFunction(() => window.__room.director().playing, null, { timeout: 10000 });
  const tourInside = await page.evaluate(async () => {
    let safe = true;
    const start = performance.now();
    while (performance.now() - start < 2400) {
      const [x, y, z] = window.__room.cam();
      safe &&= x > -2.6 && x < 2.6 && y > 0 && y < 2.7 && z > -2.2 && z < 2.4;
      await new Promise(requestAnimationFrame);
    }
    return safe;
  });
  expect(tourInside).toBe(true);
  await page.locator(".director-stop").click();
  expect(await page.evaluate(() => window.__room.cam())).toEqual(cameraBeforeTour);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const lang of ["zh", "en"]) {
  for (const dpr of [1, 1.25]) {
    test(`${lang} 390px DPR ${dpr}: postcard title and URL have separate space without changing the canvas`, async ({ browser }, testInfo) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        await page.goto(`${PAGE}?lang=${lang}`);
        await page.locator("#enter").click(); await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
        for (const mood of ["rain", "family", "tech", "chic", "slow", "tv"]) {
          const result = await page.evaluate((value) => {
            window.__room.set("mood", value);
            const original = CanvasRenderingContext2D.prototype.fillText, calls = [];
            CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
              if (text === "ROOMVERSE 3D" || text === "paulstradecraft.com") {
                const width = this.measureText(text).width;
                calls.push({ text, left: this.textAlign === "right" ? x - width : x, right: this.textAlign === "right" ? x : x + width, font: this.font });
              }
              return original.call(this, text, x, y, ...rest);
            };
            try { const card = window.__room.postcard(); return { calls, width: card.width, sourceWidth: document.querySelector("#stage canvas").width }; }
            finally { CanvasRenderingContext2D.prototype.fillText = original; }
          }, mood);
          expect(result.calls).toHaveLength(2);
          const [title, domain] = result.calls;
          expect(domain.left - title.right).toBeGreaterThanOrEqual(10);
          expect(title.left).toBeGreaterThanOrEqual(0); expect(domain.right).toBeLessThanOrEqual(result.width);
          expect(Number(domain.font.match(/([\d.]+)px/)[1])).toBeGreaterThanOrEqual(12);
          expect(result.width).toBe(result.sourceWidth);
        }
        const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: lang === "zh" ? "存成明信片" : "Save as a postcard", exact: true }).click()]);
        const file = testInfo.outputPath(`${lang}-${dpr}-postcard.webp`); await download.saveAs(file);
        const art = await readFile(file);
        expect(art.toString("ascii", 0, 4)).toBe("RIFF");
        expect(art.toString("ascii", 8, 12)).toBe("WEBP");
      } finally { await context.close(); }
    });
  }
}

test("mobile yaw opens the TV wall from the plaque-fit window fov to at least 76; desktop, postcard and the short film stay put", async ({ page }) => {
  const readFov = async (degrees) => page.evaluate((value) => {
    window.__room.setOrbitAngle(value);
    const box = document.querySelector("#stage").getBoundingClientRect();
    return { fov: window.__room.fov(), wide: box.width / box.height >= 0.8 };
  }, degrees);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${PAGE}?lang=zh&mood=rain`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
  const stage = await page.evaluate(() => {
    const box = document.querySelector("#stage").getBoundingClientRect();
    return { aspect: box.width / box.height, antialias: document.querySelector("#stage canvas").getContext("webgl2").getContextAttributes().antialias };
  });
  expect(stage.aspect).toBeLessThan(0.8);
  expect(stage.antialias).toBe(true);
  const atWindow = await readFov(0);
  expect(atWindow.fov).toBeGreaterThan(66);
  expect(atWindow.fov).toBeLessThan(76);
  const plaque = await page.evaluate(() => window.__room.plaqueView());
  expect(plaque.firstHit).toBe("house-plaque");
  const xs = plaque.corners.map((corner) => corner.x);
  const ys = plaque.corners.map((corner) => Math.abs(corner.y));
  expect(Math.max(...xs)).toBeLessThanOrEqual(0.97);
  expect(Math.min(...xs)).toBeGreaterThanOrEqual(-0.97);
  expect(Math.max(...ys)).toBeLessThanOrEqual(0.97);
  expect(plaque.corners.every((corner) => corner.z > -1 && corner.z < 1)).toBe(true);
  const at90 = (await readFov(90)).fov;
  const at135 = (await readFov(135)).fov;
  expect(at90).toBeGreaterThan(atWindow.fov);
  expect(at135).toBeGreaterThan(at90);
  expect(at135).toBeLessThan(76);
  await readFov(180);
  const updates = await page.evaluate(() => window.__room.fovProjectionUpdates());
  await page.evaluate(() => window.__room.setOrbitAngle(180));
  expect(await page.evaluate(() => window.__room.fovProjectionUpdates())).toBe(updates);
  expect(await page.evaluate(() => window.__room.tableLampLighting().lightCount)).toBe(8); // left wall was opened at 90°, so its picture spot is present
  expect(await page.evaluate(() => window.__room.leftWallArt().spot.castShadow)).toBe(true);
  expect(await page.evaluate(() => window.__room.leftWallArt().spot.shadowMap)).toBe(512);
  const fromTv = await page.evaluate(() => window.__room.postcard().toDataURL());
  await page.evaluate(() => window.__room.setOrbitAngle(0));
  expect(await page.evaluate(() => window.__room.postcard().toDataURL())).toBe(fromTv);
  await page.evaluate(() => window.__room.setOrbitAngle(180));
  const beforeTour = await page.evaluate(() => window.__room.cam());
  await page.locator(".director").click();
  await page.waitForFunction(() => window.__room.director().playing, null, { timeout: 15000 });
  expect(await page.evaluate(() => window.__room.fov())).toBeCloseTo(66, 2);
  await page.locator(".director-stop").click();
  await expect.poll(() => page.evaluate(() => window.__room.cam())).toEqual(beforeTour);
  expect(await page.evaluate(() => window.__room.fov())).toBeCloseTo(76, 2);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => page.evaluate(() => {
    const box = document.querySelector("#stage").getBoundingClientRect();
    const canvas = document.querySelector("#stage canvas");
    return box.width / box.height >= 0.8 && Math.abs(canvas.width - box.width) < 2;
  })).toBe(true);
  for (const degrees of [0, 135, 180]) {
    const reading = await readFov(degrees);
    expect(reading.wide).toBe(true);
    expect(reading.fov).toBeCloseTo(46, 2);
  }
  await page.evaluate(() => window.__room.setOrbitAngle(0));
  const desktopPlaque = await page.evaluate(() => window.__room.plaqueView());
  const desktopXs = desktopPlaque.corners.map((corner) => corner.x);
  expect(desktopPlaque.firstHit).toBe("house-plaque");
  expect(Math.max(...desktopXs)).toBeLessThanOrEqual(0.97);
  expect(desktopPlaque.corners.every((corner) => corner.z > -1 && corner.z < 1)).toBe(true);
});

for (const lang of ["zh", "en"]) {
  for (const [width, height] of [[390, 844], [390, 740], [360, 740], [360, 640]]) {
    test(`${lang} ${width}×${height} TV view frames both shelves and the window view keeps the plaque`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${PAGE}?lang=${lang}&mood=tv&view=tv`);
      await page.locator("#enter").click();
      await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
      const framing = await page.evaluate(() => {
        const stage = document.querySelector("#stage").getBoundingClientRect();
        window.__room.setOrbitAngle(0);
        const windowFov = window.__room.fov();
        const plaque = window.__room.plaqueView();
        const xs = plaque.corners.map((corner) => corner.x);
        const ys = plaque.corners.map((corner) => Math.abs(corner.y));
        window.__room.setOrbitAngle(135);
        const turningFov = window.__room.fov();
        window.__room.setOrbitAngle(180);
        const tvFov = window.__room.fov();
        const tvCameraZ = window.__room.cam()[2];
        const visibleHalfWidth = (2.4 - tvCameraZ) * Math.tan(tvFov * Math.PI / 360) * stage.width / stage.height;
        return {
          aspect: stage.width / stage.height, windowFov, turningFov, tvFov, visibleHalfWidth,
          plaqueHit: plaque.firstHit,
          plaqueMaxX: Math.max(...xs), plaqueMinX: Math.min(...xs), plaqueMaxY: Math.max(...ys),
          plaqueInFront: plaque.corners.every((corner) => corner.z > -1 && corner.z < 1),
        };
      });
      expect(framing.plaqueHit).toBe("house-plaque");
      expect(framing.plaqueInFront).toBe(true);
      expect(framing.plaqueMaxX).toBeLessThanOrEqual(0.97);
      expect(framing.plaqueMinX).toBeGreaterThanOrEqual(-0.97);
      expect(framing.plaqueMaxY).toBeLessThanOrEqual(0.97);
      expect(framing.windowFov).toBeGreaterThanOrEqual(framing.aspect < .8 ? 66 : 44);
      expect(framing.visibleHalfWidth).toBeGreaterThanOrEqual(2.23); // shelf edges ±2.13 m, plus visible margin
      expect(framing.turningFov).toBeGreaterThanOrEqual(framing.windowFov);
      expect(framing.turningFov).toBeLessThanOrEqual(framing.tvFov);
    });
  }
}

for (const [label, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 900 }]]) {
  test(`${label} can orbit through two full turns and does not snap back on release`, async ({ page }) => {
    const output = "docs/qa/roomverse-orbit-continuous";
    await mkdir(output, { recursive: true });
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room, null, { timeout: 60000 });
    const canvas = page.locator("#stage canvas");
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    await page.waitForTimeout(300);
    const start = await page.evaluate(() => window.__room.angle());
    await canvas.screenshot({ path: `${output}/${label}-rotation-start-tv.png` });
    await page.evaluate(() => window.__room.setOrbitAngle(135));
    await canvas.screenshot({ path: `${output}/${label}-rotation-135.png` });
    await page.evaluate((angle) => window.__room.setOrbitAngle(angle), start);

    const halfTurnDrag = box.height / 2;
    const x0 = box.x + 30, x1 = x0 + halfTurnDrag, y = box.y + box.height / 2;
    expect(x1).toBeLessThan(box.x + box.width - 8);
    const samples = [];
    const releases = [];
    for (let i = 1; i <= 4; i++) {
      await page.mouse.move(x0, y);
      await page.mouse.down();
      await page.mouse.move(x1, y, { steps: 12 });
      await page.mouse.up();
      const angleAtRelease = await page.evaluate(() => window.__room.angle());
      let previous = angleAtRelease, stableReads = 0, angleSettled = angleAtRelease;
      for (let poll = 0; poll < 80 && stableReads < 4; poll++) {
        await page.waitForTimeout(100);
        angleSettled = await page.evaluate(() => window.__room.angle());
        stableReads = angleSettled === previous ? stableReads + 1 : 0;
        previous = angleSettled;
      }
      expect(stableReads).toBeGreaterThanOrEqual(4); // wait for normal damping, not a fixed timing guess
      samples.push(angleSettled);
      const releaseDelta = ((angleSettled - angleAtRelease + 540) % 360) - 180;
      releases.push({ angleAtRelease, angleSettled, releaseDeltaDegrees: releaseDelta });
      if (i === 1) {
        const settledDistanceFromTv = Math.abs(((angleSettled - 180 + 540) % 360) - 180);
        expect(settledDistanceFromTv).toBeGreaterThan(30); // a released drag must not snap back to the TV preset
      }
      await canvas.screenshot({ path: `${output}/${label}-rotation-after-${i}-half-turns.png` });
    }

    const unwrap = (values) => values.reduce((sum, current, index) => {
      const previous = index === 0 ? start : values[index - 1];
      const delta = ((current - previous + 540) % 360) - 180;
      return sum + delta;
    }, 0);
    const travelled = unwrap(samples);
    expect(Math.abs(travelled)).toBeGreaterThan(650);
    expect(Math.abs(travelled)).toBeLessThan(850);
    expect(samples).toHaveLength(4);
    let fovBeforeSeam = null;
    for (const degrees of [179, 181]) {
      await page.evaluate((value) => window.__room.setOrbitAngle(value), degrees);
      const fov = await page.evaluate(() => window.__room.fov());
      expect(Number.isFinite(fov)).toBe(true);
      if (degrees === 179) fovBeforeSeam = fov;
      else expect(Math.abs(fov - fovBeforeSeam)).toBeLessThan(0.1);
    }
    const cameraBeforePostcard = await page.evaluate(() => window.__room.cam());
    await page.evaluate(() => window.__room.postcard().toDataURL());
    expect(await page.evaluate(() => window.__room.cam())).toEqual(cameraBeforePostcard);
    const panelToggle = page.locator("#panelToggle");
    if (await panelToggle.isVisible()) await panelToggle.click();
    await page.locator(".camera-window").click();
    expect(await page.evaluate(() => window.__room.angle())).toBe(0);
    await expect(page).not.toHaveURL(/view=tv/);
    await page.locator(".camera-tv").click();
    expect(await page.evaluate(() => window.__room.angle())).toBe(180);
    await expect(page).toHaveURL(/view=tv/);
    await writeFile(`${output}/${label}-rotation-measurements.json`, JSON.stringify({ viewport, start, samples, travelledDegrees: travelled, releases }, null, 2));
  });
}

test("Room 01 enters at golden hour from the home cover and still lets visitors switch moods", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&from=home`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="golden"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("#panelToggle").click();
  await page.locator('#panel .opts[aria-label="感覺"] button[data-key="rain"]').click();
  await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="rain"]')).toHaveAttribute("aria-pressed", "true");
});

test("Room 01 retries the missing night view on the next tour", async ({ page }) => {
  let requests = 0;
  await page.route("**/window/taipei-night-v1.webp", route => ++requests === 1 ? route.abort() : route.continue());
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room);
  if (await page.locator("#panelToggle").isVisible()) await page.locator("#panelToggle").click();
  await page.locator(".director").click();
  await expect(page.getByText("窗景暫時無法載入，請再試一次。")).toHaveCount(1, { timeout: 15000 });
  await page.locator(".director").click();
  await page.waitForFunction(() => window.__room.director().playing, null, { timeout: 15000 });
  expect(requests).toBe(2);
  await page.locator(".director-stop").click();
});

test("Room 01 honours a valid mood explicitly supplied with the home route", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&from=home&mood=rain`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="rain"]')).toHaveAttribute("aria-pressed", "true");
});

test("a direct Room 01 visit opens at golden hour", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`); await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect(page.locator('#panel .opts[aria-label="感覺"] button[data-key="golden"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#panel .opts button[data-key="sagewash"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#panel .opts button[data-key="alishan-tea-mist"]')).toHaveAttribute("aria-pressed", "true");
  expect((await page.evaluate(() => window.__room.musicState())).playing).toBe(false);
  const tap = async () => {
    const point = await page.evaluate(() => window.__room.robotPoint());
    await page.mouse.click(point.x, point.y);
  };
  await page.evaluate(() => window.__room.freezeAmbient());
  await page.waitForFunction(() => window.__room.robotPoint()?.front);
  await tap();
  await expect.poll(() => page.evaluate(() => window.__room.musicState().title), { timeout: 20000 }).toBe("週日華爾滋");
  await expect.poll(() => page.evaluate(() => window.__room.musicState().notes), { timeout: 15000 }).toBeGreaterThan(8);
  await page.waitForFunction(() => !window.__room.robotState().hopping);
  await tap();
  await expect.poll(() => page.evaluate(() => window.__room.musicState().title), { timeout: 20000 }).toBe("金色潮汐");
  await page.evaluate(() => window.__room.set("mood", "slow"));
  expect(await page.evaluate(() => window.__room.musicState().title)).toBe("金色潮汐");
  await page.evaluate(() => window.__room.stopMusic());
});

test("the two coffee-table books sit on the table and the red suitcase stands on its wheels in front of the painting", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  if (await page.locator("#enter").isVisible()) await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room && window.__room.softDetails, null, { timeout: 90000 });
  const d = await page.evaluate(() => window.__room.softDetails());
  // Two books only: Paul removed the bowl and the remote because they were too small to read.
  expect(d.props.items).toHaveLength(2);
  for (const item of d.props.items) {
    expect(Math.abs(item.supportGapMm), "each volume bears on the table or the book below").toBeLessThan(1);
    expect(item.bottomGapMm, "no book is sunk into the table").toBeGreaterThanOrEqual(-1);
    expect(item.insideTable, "both books sit inside the table top").toBe(true);
    expect(item.overlapsExisting, "neither book collides with what was already there").toBe(false);
  }
  // The case: upright on its wheels, lacquered shell, contact shadow, in front of the wall painting.
  expect(d.suitcase, "the suitcase is built").not.toBeNull();
  expect(Math.abs(d.suitcase.floorGapMm), "wheels touch the floor within 2 mm").toBeLessThanOrEqual(2);
  expect(d.suitcase.flat, "Paul asked for it upright").toBe(false);
  expect(d.suitcase.heightMm, "a cabin case with the handle retracted stands around 56-72 cm").toBeGreaterThan(560);
  expect(d.suitcase.heightMm).toBeLessThan(760);
  expect(d.suitcase.lacquer, "the shell carries a clearcoat").toBe(true);
  expect(d.suitcase.contactShadow, "a contact shadow decal grounds it").toBe(true);
  expect(d.suitcase.parts, "the red HAPPY FLIGHT tag hangs from the side handle").toContain("red-suitcase-tag");
  expect(d.suitcase.parts, "the four wheels share one undercarriage").toContain("red-suitcase-hardware");
  expect(d.suitcase.parts, "the tag print sits on the tag").toContain("red-suitcase-tag-print");
  expect(d.suitcase.parts).toContain("red-suitcase-carry-handles");
  for (const handle of Object.values(d.suitcase.handles)) {
    expect(handle.pieces).toBe(3);
    expect(handle.mountOverlaps).toBe(2); // grip and both mounts overlap in world-space bounding boxes
    expect(handle.min.every(Number.isFinite) && handle.max.every(Number.isFinite)).toBe(true);
  }
  expect(d.suitcase.insideRoom).toBe(true);
  expect(d.lights, "no new light was added").toBe(7); // 7 since the ceiling downlights (Paul 2026-11-19)
});

test("Room 01 light and music: dust motes drift in strong sun only, a tap on a speaker plays quiet piano, and the next tap stops it", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden&view=tv`); // the TV wall view, where the speakers are
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect.poll(async () => (await page.evaluate(() => window.__room.dustState())).visible, { timeout: 8000, message: "dust in the golden hour sun" }).toBe(true);
  expect((await page.evaluate(() => window.__room.dustState())).beam, "the sunbeam shows with the sun").toBe(true);
  await page.evaluate(() => window.__room.set("mood", "rain"));
  await expect.poll(async () => (await page.evaluate(() => window.__room.dustState())).visible, { timeout: 12000, message: "no dust in the rain" }).toBe(false);
  expect((await page.evaluate(() => window.__room.dustState())).beam, "no sunbeam in the rain").toBe(false);
  await page.waitForTimeout(1500);
  await expect.poll(async () => (await page.evaluate(() => window.__room.speakerScreen()))?.front, { timeout: 20000, message: "the speakers load" }).toBe(true);
  const spot = await page.evaluate(() => window.__room.speakerScreen());
  await page.mouse.click(spot.x, spot.y); // a real tap on the speaker
  await expect.poll(async () => (await page.evaluate(() => window.__room.musicState())).playing, { timeout: 5000 }).toBe(true);
  await expect.poll(async () => (await page.evaluate(() => window.__room.musicState())).notes, { timeout: 8000 }).toBeGreaterThan(8);
  expect((await page.evaluate(() => window.__room.musicState())).title).toBe("晨曦");
  await expect(page.locator("#plantNote")).toContainText("晨曦");
  await page.mouse.click(spot.x, spot.y); // the second tap stops it
  await expect.poll(async () => (await page.evaluate(() => window.__room.musicState())).playing).toBe(false);
  await page.evaluate(() => window.__room.set("mood", "tv")); // series night plays its own cinematic piece
  await page.evaluate(() => window.__room.playMusic());
  expect((await page.evaluate(() => window.__room.musicState())).title).toBe("追劇夜");
  await page.evaluate(() => window.__room.stopMusic());
  expect(errors).toEqual([]);
});

test("Room 01 series night: the TV speakers start the quiet piano on the next tap, and never again once the visitor switched them off", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=tv&view=tv`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect.poll(async () => (await page.evaluate(() => window.__room.speakerScreen()))?.front, { timeout: 20000, message: "the speakers load" }).toBe(true);
  await page.waitForTimeout(800);
  const state = () => page.evaluate(() => window.__room.musicState());
  await page.locator("h1").click(); // any next tap in series night
  await expect.poll(async () => (await state()).playing, { timeout: 6000 }).toBe(true);
  expect((await state()).title).toBe("追劇夜");
  const spot = await page.evaluate(() => window.__room.speakerScreen());
  await page.mouse.click(spot.x, spot.y); // switch it off by hand
  await expect.poll(async () => (await state()).playing).toBe(false);
  await page.locator("h1").click(); await page.waitForTimeout(800);
  expect((await state()).playing, "it does not start again by itself").toBe(false);
  expect(errors).toEqual([]);
});

test("Room 01 TV wall: turning to it with the view button starts the piano in a day mood too, and the window view does not", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room); await page.waitForTimeout(2200);
  await page.locator("h1").click(); await page.waitForTimeout(600);
  expect((await page.evaluate(() => window.__room.musicState())).playing, "no music in the window view by day").toBe(false);
  await page.locator(".camera-tv").evaluate((button) => button.click()); // the view button (also reachable on a phone)
  await expect.poll(async () => (await page.evaluate(() => window.__room.musicState())).playing, { timeout: 6000 }).toBe(true);
  await page.evaluate(() => window.__room.stopMusic());
  expect(errors).toEqual([]);
});

test("Room 01 the lantern is the light source: the room's fill light sits at the centre of the paper globe", async ({ page }) => {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  const info = await page.evaluate(() => window.__room.lanternInfo());
  expect(info.globe, "the lantern exists").not.toBeNull();
  expect(info.diameterMm).toBeGreaterThan(500);
  expect(info.headroom).toBeGreaterThan(2.2);
  expect(Math.abs(info.ceilingGapMm)).toBeLessThan(.1);
  for (let axis = 0; axis < 3; axis++) expect(info.fill[axis], `fill light axis ${axis}`).toBeCloseTo(info.globe[axis], 3);
  expect(info.globe[1]).toBeGreaterThan(1.9); expect(info.globe[1]).toBeLessThan(2.7); // it hangs from the ceiling, above head height
  // Paul 2026-12-29: the lamp itself is a light in every feeling, and it lights the ceiling above it.
  for (const mood of ["rain", "family", "tech", "chic", "slow", "golden", "tv"]) {
    await page.evaluate((m) => window.__room.set("mood", m), mood);
    await expect.poll(() => page.evaluate(() => window.__room.lanternInfo().bulb), { message: `${mood}: the bulb is on` }).toBeGreaterThan(.3);
    expect(await page.evaluate(() => window.__room.lanternInfo().pool), `${mood}: the ceiling is lit`).toBeGreaterThan(.3);
  }
  expect(errors).toEqual([]);
});

test("Room 01 the music plays on: one tap keeps the piece going on the real piano with no time limit until the visitor stops it", async ({ page }) => {
  test.setTimeout(170000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden&view=tv`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect.poll(async () => (await page.evaluate(() => window.__room.speakerScreen()))?.front, { timeout: 20000, message: "the speakers load" }).toBe(true);
  await page.waitForTimeout(800);
  const state = () => page.evaluate(() => window.__room.musicState());
  const spot = await page.evaluate(() => window.__room.speakerScreen());
  await page.mouse.click(spot.x, spot.y); // one tap on a speaker
  await expect.poll(async () => (await state()).playing, { timeout: 8000 }).toBe(true);
  expect((await state()).title).toBe("週日華爾滋");
  await expect.poll(async () => (await state()).piano, { timeout: 20000, message: "the real piano samples load" }).toBe(true);
  await expect.poll(async () => (await state()).bars, { timeout: 12000, message: "the music is scheduled" }).toBeGreaterThan(1);
  expect((await state()).title).toBe("週日華爾滋"); expect((await state()).group).toBe("day");
  await page.waitForTimeout(62000); // longer than the old 60 s limit
  expect((await state()).playing, "no time limit").toBe(true);
  await page.mouse.click(spot.x, spot.y); // the next tap stops it
  await expect.poll(async () => (await state()).playing).toBe(false);
  expect(errors).toEqual([]);
});

test("Room 01 golden hour opens with sage limewash behind the sofa and plain painted side walls; the stripes pair with the leaf wallpaper in the other moods", async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect.poll(async () => (await page.evaluate(() => window.__room.wallInfo())).backMap, { timeout: 20000, message: "the wallpaper loads" }).toBe(true);
  const info = async () => page.evaluate(() => window.__room.wallInfo());
  let now = await info();
  expect(now.wall).toBe("sagewash"); expect(now.backRepeat).toBeCloseTo(1 / 2.4, 3); expect(now.sideMap, "golden hour keeps plain painted side walls").toBe(false); expect(now.entrySideMap).toBe(false);
  await page.evaluate(() => window.__room.set("mood", "slow")); // another mood, its own default wall
  await page.evaluate(() => window.__room.set("wall", "botanical"));
  now = await info(); expect(now.sideMap, "with the leaf wallpaper in another mood the side walls take the stripes").toBe(true); expect(now.entrySideMap).toBe(true);
  await page.evaluate(() => window.__room.set("mood", "golden"));
  now = await info(); expect(now.wall).toBe("botanical"); expect(now.backRepeat).toBeCloseTo(1 / 1.8, 3); expect(now.sideMap, "back to golden hour: plain again").toBe(false);
  await page.evaluate(() => window.__room.set("mood", "slow")); await page.evaluate(() => window.__room.set("wall", "softwhite"));
  now = await info(); expect(now.backMap).toBe(false); expect(now.sideMap).toBe(false);
  expect(errors).toEqual([]);
});

test("Room 01 the music follows the mood, the little robot hints at the record player, and a tap on the TV screen starts it", async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  // the robot's hint after a few quiet seconds (it names the record player)
  await expect(page.locator("#robotBubble:not([hidden]) [data-bubble-copy]"), "the robot hints at the music").toContainText("唱片機", { timeout: 25000 });
  await page.evaluate(() => window.__room.playMusic());
  const state = () => page.evaluate(() => window.__room.musicState());
  await expect.poll(async () => (await state()).playing, { timeout: 8000 }).toBe(true);
  expect((await state()).title).toBe("週日華爾滋");
  await page.evaluate(() => window.__room.set("mood", "tv")); // series night while the music plays: it becomes the cinematic piece
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "series night plays the cinematic piece" }).toBe("追劇夜");
  expect((await state()).playing).toBe(true);
  await page.evaluate(() => window.__room.set("mood", "golden"));
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "and back to the waltz" }).toBe("週日華爾滋");
  await page.evaluate(() => window.__room.stopMusic());
  // a tap on the TV screen starts the music
  await page.goto(`${PAGE}?lang=zh&mood=golden&view=tv`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await expect.poll(async () => (await page.evaluate(() => window.__room.tvScreenPoint())).front, { timeout: 20000 }).toBe(true);
  await page.waitForTimeout(2500);
  const spot = await page.evaluate(() => window.__room.tvScreenPoint());
  await page.mouse.click(spot.x, spot.y - 20);
  await expect.poll(async () => (await state()).playing, { timeout: 8000, message: "a tap on the TV screen starts the music" }).toBe(true);
  await page.evaluate(() => window.__room.stopMusic());
  expect(errors).toEqual([]);
});

test("Room 01 the window-side robot is the DJ: a tap starts the music with a cover, each next tap changes the piece (thirteen pieces)", async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=slow&hint=0`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room); await page.waitForTimeout(3000);
  const state = () => page.evaluate(() => window.__room.musicState());
  const tapRobot = async () => { const p = await page.evaluate(() => window.__room.robotPoint()); await page.mouse.click(p.x, p.y); };
  await page.waitForFunction(() => window.__room.robotPoint()?.front); // Wait for the room camera before testing the DJ.
  await tapRobot();
  await expect.poll(async () => (await state()).playing, { timeout: 8000, message: "a tap on the robot starts the music" }).toBe(true);
  expect((await state()).title).toBe("晨曦");
  await expect(page.locator("#robotBubble [data-cover]"), "the bubble shows the first cover").toHaveAttribute("src", /room04-record-cover-0-v1\.webp/);
  await expect(page.locator("#robotBubble [data-bubble-copy]")).toContainText("晨曦");
  await page.waitForTimeout(1800); // the hop ends
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the next tap changes the piece" }).toBe("追劇夜");
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /room04-record-cover-5-v1\.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the third piece is Room 04's Bund swing" }).toBe("十里洋場");
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /room04-record-cover-3-v1\.webp/);
  await expect.poll(async () => (await state()).notes, { timeout: 10000, message: "the swing plays" }).toBeGreaterThan(20);
  expect(await page.evaluate(() => window.__room.musicTracks?.() ?? null)).toEqual(["晨曦", "追劇夜", "十里洋場", "午後上行", "早安咖啡", "週日華爾滋", "金色潮汐", "雨霽首班車", "留燈的人", "渡口的燈", "海灣傍晚的窗", "初燈時分", "晨光大道"]);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the fourth piece is the ambient groove" }).toBe("午後上行"); // old -> new: 微光慢拍 -> 午後上行 (renamed 2026-11-24)
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the fifth piece is Morning Pour" }).toBe("早安咖啡");
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the sixth piece is Sunday Waltz" }).toBe("週日華爾滋");
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /sunday-waltz\.webp/);
  await expect(page.locator("#robotBubble [data-bubble-copy]")).toContainText("週日華爾滋");
  await expect.poll(async () => (await state()).notes, { timeout: 12000, message: "the waltz plays" }).toBeGreaterThan(8);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the seventh piece is Golden Tide" }).toBe("金色潮汐");
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /golden-tide\.webp/);
  await expect(page.locator("#robotBubble [data-bubble-copy]")).toContainText("金色潮汐");
  await expect.poll(async () => (await state()).notes, { timeout: 12000, message: "Golden Tide plays" }).toBeGreaterThan(8);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title).toBe("雨霽首班車");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /first-train\.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "the ninth piece is A Light Left On" }).toBe("留燈的人");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /a-light-left-on\.webp/);
  await expect(page.locator("#robotBubble [data-bubble-copy]")).toContainText("留燈的人");
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title).toBe("渡口的燈");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /lights-at-the-landing.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title).toBe("海灣傍晚的窗");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /sleeve-windows-at-the-bay\.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title).toBe("初燈時分");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /sleeve-first-lamps-of-dusk\.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title).toBe("晨光大道");
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await expect(page.locator("#robotBubble [data-cover]")).toHaveAttribute("src", /sleeve-morning-light-on-the-avenue\.webp/);
  await page.waitForTimeout(1800);
  await tapRobot();
  await expect.poll(async () => (await state()).title, { timeout: 8000, message: "and back" }).toBe("晨曦");
  await page.evaluate(() => window.__room.set("mood", "slow")); // a mood that is not series night does not undo the pick
  expect((await state()).title).toBe("晨曦");
  await page.evaluate(() => window.__room.stopMusic());
  expect(errors).toEqual([]);
});

test("Room 01 the record player shows its own card over the record player: the piece now playing and the next of the ten", async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=golden&hint=0`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room); await page.waitForTimeout(3000);
  await page.evaluate(() => window.__room.recordView()); await page.waitForTimeout(1500);
  await page.evaluate(() => window.__room.tapRecordPlayer());
  await expect.poll(async () => (await page.evaluate(() => window.__room.recordCard())).shown, { timeout: 8000, message: "the card pops up over the record player" }).toBe(true);
  const card = await page.evaluate(() => window.__room.recordCard());
  expect(card.text).toContain("正在播放：週日華爾滋"); expect(card.text).toContain("下一首：金色潮汐");
  expect(card.cover).toMatch(/sunday-waltz\.webp/);
  await page.evaluate(() => window.__room.tapRecordPlayer()); // the next tap stops it, and the card goes
  await expect.poll(async () => (await page.evaluate(() => window.__room.musicState())).playing).toBe(false);
  expect((await page.evaluate(() => window.__room.recordCard())).shown).toBe(false);
  expect(errors).toEqual([]);
});

test("Room 01 layers Room 04's soft rain sound under music in the rainy-day staying-in mood", async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&mood=rain&hint=0`);
  await page.locator("#enter").click(); await page.waitForFunction(() => window.__room);
  await page.waitForFunction(() => window.__room.robotPoint()?.front);
  const state = () => page.evaluate(() => window.__room.musicState());
  expect((await state()).playing, "silent until the visitor starts the music").toBe(false);
  expect((await state()).rain).toBe(false);
  const p = await page.evaluate(() => window.__room.robotPoint());
  await page.mouse.click(p.x, p.y);
  await expect.poll(async () => (await state()).playing, { timeout: 8000 }).toBe(true);
  await expect.poll(async () => (await state()).rain, { timeout: 4000, message: "rain sound starts under music in rain mood" }).toBe(true);
  await page.evaluate(() => window.__room.set("mood", "golden"));
  await expect.poll(async () => (await state()).rain, { timeout: 4000, message: "rain fades out when leaving rain mood" }).toBe(false);
  await page.evaluate(() => window.__room.set("mood", "rain"));
  await expect.poll(async () => (await state()).rain, { timeout: 4000, message: "rain fades back in on switching back to rain mood" }).toBe(true);
  await page.evaluate(() => window.__room.stopMusic());
  await expect.poll(async () => (await state()).rain, { timeout: 4000, message: "rain stops when music stops" }).toBe(false);
  expect(errors).toEqual([]);
});
