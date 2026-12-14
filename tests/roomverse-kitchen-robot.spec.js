import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/kitchen/";

for (const width of [1440, 390]) {
  test(`the Room 03 robot stands on the floor in the opening view and its bubble links to Rooms 01 and 02 at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.goto(`${PAGE}?lang=zh`);
    await page.waitForFunction(() => window.__room03?.robotInfo?.().ready, null, { timeout: 60000 });
    const robot = await page.evaluate(() => window.__room03.robotInfo());
    // The robot is the same 46 cm body as Rooms 01 and 02, plus (2026-12-14, robot-detail.js) its antenna, which stands about 8 cm above the head and is part of the measured box: 46 + 8 cm.
    expect(robot.heightMm, "same 46 cm body as Rooms 01 and 02, plus its antenna").toBeGreaterThanOrEqual(440);
    expect(robot.heightMm).toBeLessThanOrEqual(560);
    expect(Math.abs(robot.floorGapMm), "feet on the floor").toBeLessThanOrEqual(1);
    expect(robot.belt, "its own colour: a lemon-yellow belt (Room 01 sage, Room 02's door robot terracotta)").toBe("#e3b23c");
    if (width === 390) await page.evaluate(() => window.__room03.setView(0.5));
    const hit = page.locator("#robotHit");
    await expect(hit, "a tap target over the robot").toBeVisible();
    expect(await hit.getAttribute("aria-label")).toContain("機器人");
    const box = await hit.boundingBox();
    expect(Math.min(box.width, box.height), "touch target at least 44 px").toBeGreaterThanOrEqual(44);
    await hit.click();
    const bubble = page.locator("#robotBubble");
    await expect(bubble).toBeVisible();
    // 2026-11-05: the bubble opens the shared travel chooser instead of holding two links.
    await bubble.locator("[data-robot-travel]").click();
    const rooms = await page.locator(".travel-door-dialog .travel-door-card h3").allTextContents();
    expect(rooms.map((name) => name.slice(0, 7))).toEqual(["Room 01", "Room 02", "Room 04"]);
  });
}
