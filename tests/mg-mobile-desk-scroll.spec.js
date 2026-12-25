import { test, expect } from "@playwright/test";

// Paul 2026-12-17: the MG desk window is longer on a phone (330 → 420 px; desktop 432 → 486 at 900 high) and a
// vertical swipe that starts on the desk now scrolls the page — it used to be `touch-action: none`, a dead zone
// covering most of the first screen. The 15 s fish game still locks the desk while aiming, dragging MG still
// moves the cat without scrolling, and tapping a toy / pose / wardrobe below the fold glides the desk back into
// view so the reaction is actually seen. A small phone-only line under the caption says the controls are below.

const PAGE = "/mg-mini-demo/";

async function openPhone(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(PAGE, { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", /idle\/\d+\.webp$/, { timeout: 15000 });
  await page.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(page);
  return { ctx, page, cdp, errors };
}

async function swipe(cdp, page, x, y1, y2) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y1 }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: Math.round(y1 + ((y2 - y1) * i) / 12) }] });
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(800);
}

async function tap(cdp, page, x, y) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await page.waitForTimeout(60);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));

test("phone: the desk is a longer window and a swipe that starts on it scrolls the page", async ({ browser }) => {
  const { ctx, page, cdp, errors } = await openPhone(browser);
  const stage = await page.locator("#stage").boundingBox();
  expect(stage.height, "the phone desk is taller than the old 330px").toBeGreaterThanOrEqual(420);
  expect(stage.width).toBeGreaterThan(300);
  // the cat is still inside the window, and there is no sideways scroll
  const pet = await page.locator("#pet").boundingBox();
  expect(pet.y).toBeGreaterThanOrEqual(stage.y - 1);
  expect(pet.y + pet.height).toBeLessThanOrEqual(stage.y + stage.height + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  // the desk lets vertical panning through; the page is longer than before (controls below stay reachable)
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#stage")).touchAction)).toBe("pan-y");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(2100);

  // a vertical swipe that starts in the middle of the desk scrolls (was 0 -> 0 before)
  await swipe(cdp, page, 140, 620, 220);
  expect(await scrollY(page)).toBeGreaterThan(150);

  // and the lower part of the desk scrolls too
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await swipe(cdp, page, 300, 700, 300);
  expect(await scrollY(page)).toBeGreaterThan(150);

  expect(errors).toEqual([]);
  await ctx.close();
});

test("phone: the window still answers taps, and dragging MG moves the cat without scrolling the page", async ({ browser }) => {
  const { ctx, page, cdp, errors } = await openPhone(browser);

  // tapping the window still swaps day / night on touch-down
  const win = await page.locator(".stage-window").boundingBox();
  await tap(cdp, page, Math.round(win.x + win.width / 2), Math.round(win.y + win.height / 2));
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme), { timeout: 3000 }).toBe("lamp");

  // tapping the wall still calls MG over
  const stage = await page.locator("#stage").boundingBox();
  await tap(cdp, page, Math.round(stage.x + stage.width * 0.3), Math.round(stage.y + stage.height * 0.3));
  await expect.poll(() => page.evaluate(() => document.getElementById("stateLabel").textContent), { timeout: 3000 }).not.toBe("");

  // a vertical drag that starts on the cat moves the cat up and does NOT scroll the page (the cat keeps touch-action: none)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const pet = await page.locator("#pet").boundingBox();
  const y0 = await scrollY(page);
  const cx = Math.round(pet.x + pet.width / 2);
  const cy = Math.round(pet.y + pet.height / 2);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy }] });
  for (let i = 1; i <= 10; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx, y: cy - i * 12 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(500);
  const pet2 = await page.locator("#pet").boundingBox();
  expect(pet2.y).toBeLessThan(pet.y - 30);
  expect(await scrollY(page)).toBe(y0);
  expect(errors).toEqual([]);
  await ctx.close();
});

test("phone: the fish game locks scroll while it runs, then scrolling works again", async ({ browser }) => {
  const { ctx, page, cdp, errors } = await openPhone(browser);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  await page.locator("#btnGame").click();

  // the round starts and the desk glides into view so the game is visible
  await expect(page.locator("#stage")).toHaveClass(/game-on/, { timeout: 4000 });
  await expect.poll(() => page.evaluate(() => { const r = document.querySelector("#stage").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }), { timeout: 4000 }).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#stage")).touchAction)).toBe("none");

  // a vertical swipe inside the desk no longer scrolls while the round is live
  const y0 = await scrollY(page);
  await swipe(cdp, page, 120, 300, 150);
  expect(await scrollY(page)).toBe(y0);

  // stop the round: the desk is unlocked and a swipe on it scrolls again
  await page.locator("#btnGame").click();
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/, { timeout: 4000 });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#stage")).touchAction)).toBe("pan-y");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  // MG walks about. A swipe that starts on MG drags MG, as it should, so this one starts on the other side of the desk.
  const mg = await page.locator("#pet").boundingBox();
  await swipe(cdp, page, mg.x + mg.width / 2 < 195 ? 330 : 60, 620, 260);
  expect(await scrollY(page)).toBeGreaterThan(150);
  expect(errors).toEqual([]);
  await ctx.close();
});

test("phone: tapping a pose or a toy below the fold glides the desk back into view so the reaction is seen", async ({ browser }) => {
  const { ctx, page, errors } = await openPhone(browser);
  const stageInView = () => page.evaluate(() => { const r = document.querySelector("#stage").getBoundingClientRect(); return r.top >= -2 && r.bottom <= innerHeight + 2; });

  // a pose far down the page
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  expect(await stageInView()).toBe(false);
  await page.locator("#btnWave").click();
  await expect(page.locator("#stateLabel")).toHaveText("Wave!", { timeout: 4000 });
  await expect.poll(stageInView, { timeout: 4000 }).toBe(true);

  // a toy: the wand spawns and the desk comes into view too
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  expect(await stageInView()).toBe(false);
  await page.locator("#btnWand").click();
  await expect(page.locator(".stage-wand")).toHaveCount(1, { timeout: 4000 });
  await expect.poll(stageInView, { timeout: 4000 }).toBe(true);

  expect(errors).toEqual([]);
  await ctx.close();
});

test("the phone-only scroll cue says the controls are below; desktop keeps it hidden and its desk is longer too", async ({ browser }) => {
  // phone
  {
    const { ctx, page } = await openPhone(browser);
    const cue = page.locator(".cap-scroll");
    await expect(cue).toBeVisible();
    await expect(cue).toContainText("都在下面");
    await page.locator("#langSwitch").click();
    await expect(cue).toContainText("are below");
    await ctx.close();
  }
  // desktop 1440x900
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(PAGE, { waitUntil: "load" });
    await expect(page.locator("#petImg")).toHaveAttribute("src", /idle\/\d+\.webp$/, { timeout: 15000 });
    await page.waitForTimeout(400);
    const stage = await page.locator("#stage").boundingBox();
    expect(stage.height, "desktop desk: 432 -> ~486 at 900px high").toBeGreaterThanOrEqual(460);
    await expect(page.locator(".cap-scroll")).toBeHidden();
    // no auto-reveal on desktop: clicking a pose keeps the scroll position
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    const y0 = await scrollY(page);
    await page.locator("#btnDance").click();
    await page.waitForTimeout(700);
    expect(await scrollY(page)).toBe(y0);
    await ctx.close();
  }
});
