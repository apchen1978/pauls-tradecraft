import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/";

// GrokBot 2026-12-14 (Paul: find where Room 01 can be more refined, free rein): the window had no sill. A slim oak sill now sits under the frame,
// between the curtains, with four small finds on it: a Taipei postcard leaning on the frame, a terracotta succulent, a round cream ceramic cat and a
// tea light that is lit in the evening and night moods. Everything stands on the sill top; the numbers come from window.__room.propFit().sill.
test("Room 01 window sill: the sill and its four finds sit for real, and the tea light follows the mood", async ({ page }) => {
  test.setTimeout(150000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=zh&hint=0`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room?.propFit, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  const s = (await page.evaluate(() => window.__room.propFit())).sill;
  expect(s.meshes, "the named sill meshes are in the scene").toEqual(["window-sill-corner", "window-sill-tealight-glass", "window-sill-postcard", "window-sill-tealight-flame", "window-sill-tealight-glow"]);
  // the sill: tucked 5 mm into the wall, flush under the window frame, clear of both curtains
  expect(s.topY).toBeCloseTo(0.72, 3);
  expect(s.embedInWallMm, "the sill is set into the wall").toBeGreaterThanOrEqual(4);
  expect(Math.abs(s.underFrameMm), "the sill meets the frame's bottom bar").toBeLessThanOrEqual(1);
  expect(s.curtainClearMm.left, "no curtain pleat passes through the sill (left)").toBeGreaterThanOrEqual(10);
  expect(s.curtainClearMm.right, "no curtain pleat passes through the sill (right)").toBeGreaterThanOrEqual(10);
  // every find stands on the sill top, inside its edges
  for (const [k, v] of Object.entries(s.seatMm)) expect(Math.abs(v), `${k} stands on the sill`).toBeLessThanOrEqual(1.5);
  for (const [k, v] of Object.entries(s.inside)) expect(v, `${k} stays on the sill`).toBe(true);
  // the postcard leans on the frame's front-top edge: touching it, its foot in front of the frame, its top clear of the glass
  expect(s.postcardLeanMm, "the postcard touches the frame edge").toBeLessThanOrEqual(1);
  expect(s.postcardFootFromFrameMm, "the postcard's foot is on the sill, in front of the frame").toBeGreaterThanOrEqual(5);
  expect(s.postcardTopFromGlassMm, "the postcard's top stays clear of the glass").toBeGreaterThanOrEqual(20);
  for (const [k, v] of Object.entries(s.gapsMm)) expect(v, `${k}: the finds do not touch`).toBeGreaterThanOrEqual(40);
  // the tea light is lit in the evening and night moods and unlit by day
  for (const [mood, lit] of [["family", false], ["tv", true], ["slow", false], ["rain", true], ["golden", true]]) {
    await page.evaluate((m) => window.__room.set("mood", m), mood);
    await expect.poll(async () => (await page.evaluate(() => window.__room.propFit())).sill.lit, { timeout: 30000, message: `tea light in ${mood}` }).toBe(lit);
  }
  expect(errors).toEqual([]);
});
