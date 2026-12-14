import { expect, test } from "@playwright/test";

// GrokBot 2026-12-14 (Paul: refine the small things on the robot counter top, free rein): the takeaway lid stack, the biscuit plate and its
// biscuits, and the pastry tongs. The room batches these into shared material meshes, so the test checks the scene budget, the lid stock record
// and that the physics audit still passes for the lid stack.
test("Room 04 counter props: lid stack stays a stack of 7 on the counter and the scene stays inside its budget", async ({ page }) => {
  test.setTimeout(240000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/roomverse-3d/cafe/?lang=zh");
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  await page.waitForTimeout(8000);
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.takeawayLidStock).toMatchObject({ count: 7, radius: 0.041, baseY: 1.05 });
  expect(info.meshes).toBe(134);
  expect(info.vertices).toBeLessThanOrEqual(250000);
  const checks = await page.evaluate(() => window.__room04.physicsAudit());
  const lids = checks.filter(({ name }) => name.startsWith("takeaway-lid-"));
  expect(lids).toHaveLength(7);
  for (const lid of lids) expect(lid.ok, lid.name).toBe(true);
  expect(errors).toEqual([]);
});

// GrokBot 2026-12-14 round 2: the straw holder, its straws, the sage biscuit jar and the napkin dispenser. The props are batched into shared
// material meshes, so the check is the budget, the 46 straw supports (each straw stays inside the holder wall) and a clean physics audit.
test("Room 04 counter props round 2: straw holder keeps all 46 straws inside the wall and the physics audit passes", async ({ page }) => {
  test.setTimeout(240000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prototype/roomverse-3d/cafe/?lang=zh");
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
  await page.waitForTimeout(8000);
  const info = await page.evaluate(() => window.__room04.info());
  expect(info.meshes).toBe(134);
  expect(info.vertices).toBeLessThanOrEqual(250000);
  const checks = await page.evaluate(() => window.__room04.physicsAudit());
  const straws = checks.filter(({ name }) => name.startsWith("straw-"));
  expect(straws).toHaveLength(46);
  for (const straw of straws) expect(straw.ok, straw.name).toBe(true);
  expect(checks.filter(({ ok }) => !ok).map(({ name }) => name)).toEqual([]);
  expect(errors).toEqual([]);
});
