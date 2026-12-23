import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/bedroom/";

// Room 02 window-sill cluster: three shallow finds on the 9.5 cm sill. Numbers come from window.__bedroom.sillFit().
test("Room 02 window sill: plant, notebook and glass sit on the sill, clear of curtains, sash and glass", async ({ page }) => {
  test.setTimeout(150000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__bedroom?.sillFit, null, { timeout: 90000 });
  await page.waitForFunction(() => window.__bedroom.windowParts().sash, null, { timeout: 60000 });
  await page.waitForTimeout(1200);
  const s = await page.evaluate(() => window.__bedroom.sillFit());
  expect(s.meshes).toEqual(["window-sill-plant", "window-sill-book", "window-sill-postcard", "window-sill-glass", "window-sill-water", "window-sill-glint"]);
  expect(s.sill.depthMm, "the sill stays the built 9.5 cm depth").toBeGreaterThanOrEqual(94);
  expect(s.sill.depthMm).toBeLessThanOrEqual(96);
  expect(s.sill.top).toBeCloseTo(0.86, 3);
  expect(s.radiatorGapMm, "the sill stays well above the radiator").toBeGreaterThanOrEqual(300);
  expect(s.plaqueGapMm, "the cluster never crowds the house plaque").toBeGreaterThanOrEqual(80);
  for (const name of s.meshes.filter((n) => n !== "window-sill-glint")) {
    if (name === "window-sill-water") expect(s.seatMm[name], "the water sits inside the glass, above the sill").toBeGreaterThan(4);
    else expect(Math.abs(s.seatMm[name]), `${name} stands on the sill`).toBeLessThanOrEqual(1.5);
    expect(s.inside[name], `${name} stays on the sill`).toBe(true);
    expect(s.glassClearMm[name], `${name} stays in front of the window glass`).toBeGreaterThanOrEqual(1.5);
    expect(s.sashClearMm[name], `${name} stays inside the sash opening`).toBeGreaterThanOrEqual(80);
    expect(s.bounds[name].max[2], `${name} front stays in front of the sash plane`).toBeGreaterThan(s.sashZ + .008);
    expect(s.curtainClearMm[name].left, `${name} clear of the left curtain`).toBeGreaterThanOrEqual(20);
    expect(s.curtainClearMm[name].right, `${name} clear of the right curtain`).toBeGreaterThanOrEqual(20);
    expect(s.curtainClearMm[name].hem, `${name} stays below the curtain hem`).toBeGreaterThanOrEqual(6);
    expect(s.curtainClearMm[name].back, `${name} stays behind the curtain plane`).toBeGreaterThanOrEqual(8);
  }
  const day = s.glint.opacity;
  await page.evaluate(() => window.__bedroom.setMood("golden"));
  await page.waitForTimeout(400);
  const golden = (await page.evaluate(() => window.__bedroom.sillFit())).glint;
  expect(golden.opacity, "golden hour lifts the glass glint").toBeGreaterThan(day + .2);
  await page.evaluate(() => window.__bedroom.setMood("night"));
  await page.waitForTimeout(400);
  const night = (await page.evaluate(() => window.__bedroom.sillFit())).glint;
  expect(night.opacity, "night keeps a faint warm lamp glint").toBeGreaterThan(day);
  expect(night.opacity).toBeLessThan(golden.opacity);
  await page.evaluate(() => window.__bedroom.setMood("focus"));
  await page.evaluate(() => window.__bedroom.lookTo("center"));
  await page.waitForTimeout(1200);
  const t = await page.evaluate(() => window.__bedroom.storyTargets()["window-sill-cluster"]);
  const stage = page.locator("#stage canvas");
  const box = await stage.boundingBox();
  await page.mouse.click(box.x + (t.x + 1) / 2 * box.width, box.y + (1 - t.y) / 2 * box.height);
  await page.waitForTimeout(400);
  const story = await page.evaluate(() => window.__bedroom.propStory());
  expect(story.visible && story.key === "window-sill-cluster", "a tap on the sill cluster shows its story").toBe(true);
  expect(errors).toEqual([]);
});
