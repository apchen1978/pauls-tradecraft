import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/kitchen/?lang=en";

async function openRoom(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(PAGE);
  await page.waitForFunction(() => window.__room03?.info && window.__room03.info().drawCallsLastFrame > 0 && window.__room03.robotInfo().ready, null, { timeout: 120000 });
  return errors;
}

test("Room 03 the credenza record player is a real, supported object (step 1: no sound)", async ({ page }) => {
  test.setTimeout(150000);
  const errors = await openRoom(page);
  const info = await page.evaluate(() => window.__room03.recordPlayerInfo());
  // Real size: a compact deck, 320 x 420 mm footprint, a 276 mm platter.
  expect(info.dimensionsMm).toEqual([320, 42, 420]);
  expect(info.platterMm).toBe(276);
  // Feet are embedded in what they stand on and in what they carry (paul's physics rules): no floating, no gap.
  expect(info.footIntoTopMm, "feet start inside the oak top").toBeGreaterThanOrEqual(2);
  expect(info.footIntoPlinthMm, "feet run into the plinth").toBeGreaterThanOrEqual(5);
  // The stylus rests just above the record, not through it and not floating high.
  expect(info.tonearmEndAboveVinylMm).toBeGreaterThanOrEqual(0);
  expect(info.tonearmEndAboveVinylMm).toBeLessThanOrEqual(12);
  // It sits on the credenza top (0.815 m) and stays on the credenza.
  expect(info.bounds.min[1]).toBeGreaterThanOrEqual(0.8);
  expect(info.bounds.max[1]).toBeLessThanOrEqual(0.95);
  expect(info.bounds.min[0]).toBeGreaterThan(2.55);
  expect(info.bounds.max[0]).toBeLessThan(3.0);
  // The cable-car keepsake moved to the nook console and rests on it with no gap.
  expect(Math.abs(info.nookKeepsake.consoleGapMm), "the cable car rests on the nook console (within 1 mm)").toBeLessThanOrEqual(1);
  // Its power cord starts inside the deck, rests on the oak top (no float, no dip into the wood), then climbs the wall and ends inside the neck of a plug in a US duplex outlet
  // 165 mm above the top (Paul 2026-11-19: it used to vanish into the plaster).
  expect(info.cord.startInsideDeckMm).toBeGreaterThanOrEqual(3);
  expect(info.cord.lowestAboveTopMm, "the cord lies on the top").toBeGreaterThanOrEqual(0);
  expect(info.cord.lowestAboveTopMm, "the cord lies on the top").toBeLessThanOrEqual(1);
  expect(info.cord.clearOfDeckUnderside).toBe(true);
  expect(info.cord.endIntoWallMm, "the cord no longer goes into the plaster: it stays in front of the wall").toBeLessThan(0);
  expect(info.cord.outletCentreAboveTopMm, "the outlet stands 165 mm above the top").toBe(165);
  expect(info.cord.cordEndInsideNeck, "the cord ends inside the plug's neck").toBe(true);
  expect(info.cord.cordEndAboveNeckBottomMm, "and well inside it").toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});

test("Room 03 a glowing ring points at the record player; one tap plays West Coast Sun, Brooklyn Windowsill and Afternoon Lane round and round; the next tap stops", async ({ page }) => {
  test.setTimeout(240000);
  const errors = await openRoom(page);
  const audioFiles = () => page.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /\.mp3/i.test(n)));
  expect(await audioFiles(), "no piano sample files (mp3) are fetched before the first tap").toEqual([]);
  const state = () => page.evaluate(() => window.__room03.recordMusicState());
  // The "Record player" button walks the camera in to a close look at the credenza end.
  await page.locator("#recordView").click();
  // Paul 2026-11-22: the record view was widened to frame the whole deck (and then the stereo swing was clamped on the wall
  // side), so the walk-in settles at 2.34 m. Old -> new: 1.4 -> 3.4 m, the current RECORD_VIEW.maxDistance.
  await expect.poll(async () => (await page.evaluate(() => window.__room03.recordViewInfo()))?.distance ?? 99, { timeout: 8000, message: "the camera walks in to the record view" }).toBeLessThan(3.4);
  const view = await page.evaluate(() => window.__room03.recordViewInfo());
  expect(view.distance, "close enough to see the grooves, not inside the furniture").toBeGreaterThan(0.55);
  await expect(page.locator("#vinylRing"), "the ring appears a few seconds after the room opens").toBeVisible({ timeout: 20000 });
  // A tap on the platter's edge counts, not only the exact centre.
  const ring = await page.locator("#vinylRing").boundingBox();
  const spot = await page.evaluate(() => { const v = window.__room03.camera; const rect = document.querySelector("canvas").getBoundingClientRect(); const q = new v.position.constructor(2.77 + 0.1, 0.875, 0.53).project(v); return { x: rect.left + (q.x + 1) * rect.width / 2, y: rect.top + (1 - q.y) * rect.height / 2 }; });
  expect(Math.hypot(spot.x - (ring.x + ring.width / 2), spot.y - (ring.y + ring.height / 2)), "the platter edge is farther from the ring centre than a ring radius").toBeGreaterThan(20);
  // Tap 1: Room 03's own piece, 灣區晴日, plays first.
  await page.mouse.click(spot.x, spot.y);
  await expect(page.locator("#vinylRing"), "the ring goes away once the record player has been found").toBeHidden();
  expect((await page.evaluate(() => window.__room03.recordPlayerInfo())).hintSeen).toBe(true);
  await expect.poll(async () => (await state()).bay.playing, { timeout: 8000, message: "the first tap starts the music" }).toBe(true);
  expect((await state()).side).toBe(0);
  expect((await state()).bay.title).toBe("灣區晴日");
  await expect.poll(async () => (await state()).bay.piano, { timeout: 20000, message: "the real piano samples load after the tap" }).toBe(true);
  await expect.poll(async () => (await state()).bay.notes, { timeout: 15000 }).toBeGreaterThan(12);
  expect((await audioFiles()).length, "the piano samples were fetched by the tap").toBeGreaterThan(0);
  // With no second tap, the next piece follows once 灣區晴日 has played its 24 bars (about 63 s).
  await expect.poll(async () => (await state()).side, { timeout: 120000, intervals: [1000], message: "布魯克林窗台 follows by itself" }).toBe(1);
  expect((await state()).bay.playing, "the first piece has stopped").toBe(false);
  await expect.poll(async () => (await state()).windowsill.playing, { timeout: 8000 }).toBe(true);
  expect((await state()).windowsill.title).toBe("布魯克林窗台");
  // The rest of the round (skipped ahead here, to keep the test short): 午後弄堂, then back to the first piece.
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(2);
  expect((await state()).windowsill.playing).toBe(false);
  await expect.poll(async () => (await state()).lane.playing, { timeout: 8000 }).toBe(true);
  expect((await state()).lane.title).toBe("午後弄堂");
  await expect.poll(async () => (await state()).lane.notes, { timeout: 15000 }).toBeGreaterThan(8);
  // Paul 2026-11-22: after 午後弄堂 comes Room 01's 晨曦 (the epic 追劇夜 joins only on movie night), then back to the first piece.
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "the day piece follows 午後弄堂").toBe(4);
  expect((await state()).lane.playing).toBe(false);
  await expect.poll(async () => (await state()).epic.title, { timeout: 8000 }).toBe("午後上行"); // old -> new: 微光慢拍 -> 午後上行, renamed 2026-11-24 because the piece is now an ascending theme
  // It is a 42-bar piece: it must not be handed on after sixteen bars (about 38 s), but play on past that.
  await expect.poll(async () => (await state()).epic.bars, { timeout: 70000, intervals: [1000], message: "午後上行 plays beyond bar 20" }).toBeGreaterThan(20);
  expect((await state()).side, "午後上行 is still the piece that plays").toBe(4);
  expect((await state()).epic.playing).toBe(true);
  // 早安咖啡 is side 5, 週日華爾滋 is side 6, and 金色潮汐 is side 7 of the round; the round then returns to 灣區晴日.
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "早安咖啡 follows 午後上行").toBe(5);
  await expect.poll(async () => (await state()).morning.playing, { timeout: 8000 }).toBe(true);
  expect((await state()).morning.title).toBe("早安咖啡");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "週日華爾滋 follows 早安咖啡").toBe(6);
  await expect.poll(async () => (await state()).waltz.playing, { timeout: 8000 }).toBe(true);
  expect((await state()).waltz.title).toBe("週日華爾滋");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "金色潮汐 follows 週日華爾滋").toBe(7);
  await expect.poll(async () => (await state()).golden.playing, { timeout: 8000 }).toBe(true);
  expect((await state()).golden.title).toBe("金色潮汐");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(8);
  await expect.poll(async () => (await state()).train.currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  expect((await state()).train.title).toBe("雨霽首班車");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "留燈的人 follows 雨霽首班車").toBe(9);
  await expect.poll(async () => (await state()).light.currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  expect((await state()).light.title).toBe("留燈的人");
  expect((await state()).train.playing).toBe(false);
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(10);
  await expect.poll(async () => (await state()).ferry.currentTime, {timeout:15000}).toBeGreaterThan(.15);
  expect((await state()).ferry.title).toBe("渡口的燈");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(11);
  await expect.poll(async () => (await state()).bayWindows.currentTime, {timeout:15000}).toBeGreaterThan(.15);
  expect((await state()).ferry.playing).toBe(false);
  expect((await state()).bayWindows.title).toBe("海灣傍晚的窗");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(12);
  await expect.poll(async () => (await state()).firstLamps.currentTime, {timeout:15000}).toBeGreaterThan(.15);
  expect((await state()).bayWindows.playing).toBe(false);
  expect((await state()).firstLamps.title).toBe("初燈時分");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece())).toBe(13);
  await expect.poll(async () => (await state()).morningAvenue.currentTime, {timeout:15000}).toBeGreaterThan(.15);
  expect((await state()).firstLamps.playing).toBe(false);
  expect((await state()).morningAvenue.title).toBe("晨光大道");
  expect(await page.evaluate(() => window.__room03.nextRecordPiece()), "it loops back to the first piece").toBe(0);
  await expect.poll(async () => (await state()).bay.playing, { timeout: 8000 }).toBe(true);
  // The next tap stops it.
  await page.waitForTimeout(1200);
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await state()).side, { timeout: 8000 }).toBe(-1);
  for (const piece of ["bay", "windowsill", "lane", "morning", "waltz", "golden"]) expect((await state())[piece].playing).toBe(false);
  // Leaving the close view (here by the entry-wall button) restores the normal orbit.
  await page.locator("#plaqueView").click();
  expect(await page.evaluate(() => window.__room03.recordViewInfo())).toBeNull();
  expect(errors).toEqual([]);
});

test("Room 03 (Card I) the platter turns and the arm drops onto the vinyl only while a piece plays", async ({ page }) => {
  test.setTimeout(240000);
  const errors = await openRoom(page);
  const motion = async () => (await page.evaluate(() => window.__room03.recordPlayerInfo())).motion;
  const stopped = await motion();
  expect(stopped.playing).toBe(false);
  expect(stopped.looping, "no animation loop while stopped").toBe(false);
  expect(stopped.armAngle).toBeCloseTo(stopped.armRest, 3);
  expect(stopped.stylusFromCentreMm, "parked: the stylus is clear of the platter").toBeGreaterThan(stopped.platterRadiusMm + 8);
  // Physics: the rest post stands in the deck top and its top meets the tube's underside (0-2 mm).
  expect(stopped.restIntoDeckMm).toBeGreaterThanOrEqual(0); expect(stopped.restIntoDeckMm).toBeLessThanOrEqual(2);
  expect(stopped.restTopToTubeMm).toBeGreaterThanOrEqual(-2); expect(stopped.restTopToTubeMm).toBeLessThanOrEqual(0);
  await page.locator("#recordView").click();
  // The walk passes inside 2.4 m on its way in (about 1.68 m at the closest) and only then settles
  // at the record, about 2.34 m back. A click aimed during that walk uses a screen point the
  // record has already left. Wait until the camera has actually stopped, then project the vinyl
  // (2.77, 0.87, 0.475) with an up-to-date camera matrix.
  await expect.poll(async () => page.evaluate(() => {
    const distance = window.__room03.recordViewInfo()?.distance;
    const now = performance.now();
    if (distance == null || distance >= 2.4) { window.__recordStable = null; return false; }
    const mark = window.__recordStable;
    if (!mark || Math.abs(mark.distance - distance) >= 0.002) { window.__recordStable = { distance, at: now }; return false; }
    return now - mark.at > 400;
  }), { timeout: 15000 }).toBe(true);
  const spot = await page.evaluate(() => {
    const v = window.__room03.camera;
    v.updateMatrixWorld();
    const rect = document.querySelector("canvas").getBoundingClientRect();
    const q = new v.position.constructor(2.77, 0.87, 0.475).project(v);
    return { x: rect.left + (q.x + 1) * rect.width / 2, y: rect.top + (1 - q.y) * rect.height / 2 };
  });
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await page.evaluate(() => window.__room03.recordMusicState())).side, { timeout: 8000 }).toBe(0);
  await expect.poll(async () => (await motion()).armAngle, { timeout: 5000, message: "the arm swings onto the record" }).toBeCloseTo(stopped.armPlay, 3);
  const playing = await motion();
  expect(playing.looping).toBe(true);
  expect(playing.stylusFromCentreMm, "the stylus lands on the vinyl").toBeLessThan(playing.vinylRadiusMm - 5);
  expect(playing.stylusFromCentreMm, "on the grooves, not the label").toBeGreaterThan(playing.labelRadiusMm + 5);
  await page.waitForTimeout(600);
  expect((await motion()).platterAngle, "the platter turns").not.toBeCloseTo(playing.platterAngle, 2);
  // The stylus still rests on the vinyl, as in step 1.
  const info = await page.evaluate(() => window.__room03.recordPlayerInfo());
  expect(info.tonearmEndAboveVinylMm).toBeGreaterThanOrEqual(0); expect(info.tonearmEndAboveVinylMm).toBeLessThanOrEqual(12);
  await page.evaluate(() => window.__room03.stopRecord());
  await expect.poll(async () => (await motion()).looping, { timeout: 5000, message: "the loop ends once the arm is parked" }).toBe(false);
  expect((await motion()).armAngle).toBeCloseTo(stopped.armRest, 3);
  expect(errors).toEqual([]);
});
