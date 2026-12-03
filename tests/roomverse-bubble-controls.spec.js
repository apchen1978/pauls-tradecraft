import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/";

// 2026-12-04: with the TV wall in view, the window-side robot (behind the camera) speaks its mood line. Its bubble was pinned to the lower right corner on top of the
// Full screen button, squeezed to two short lines. The bubble now speaks from the lower middle when its speaker is out of the picture, and keeps clear of the controls.
for (const [label, viewport, mobile] of [["desktop 1440", { width: 1440, height: 900 }, false], ["phone 390", { width: 390, height: 844 }, true]]) {
  test(`Room 01 mood bubble does not cover the picture's controls with the TV wall in view (${label})`, async ({ browser }) => {
    test.setTimeout(150000);
    const context = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage();
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${PAGE}?lang=en&hint=0`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room?.robotState, null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.__room.setOrbitAngle(180)); // facing the TV wall: the window-side robot is behind the camera
    await page.evaluate(() => window.__room.set("mood", "slow"));
    await expect.poll(async () => (await page.evaluate(() => window.__room.robotState())).speaking, { timeout: 5000 }).toBe(true);
    const r = await page.evaluate(() => {
      const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
      const stage = box(document.getElementById("stage")), bubble = box(document.getElementById("robotBubble"));
      const controls = [...document.querySelectorAll("#stage .immersive-enter, #panelToggle")].filter((el) => !el.hidden && el.offsetParent).map(box);
      return { stage, bubble, controls, width: bubble.r - bubble.l };
    });
    expect(r.bubble.l, "inside the picture on the left").toBeGreaterThanOrEqual(r.stage.l);
    expect(r.bubble.r, "inside the picture on the right").toBeLessThanOrEqual(r.stage.r + 1);
    expect(r.bubble.t).toBeGreaterThanOrEqual(r.stage.t);
    expect(r.bubble.b).toBeLessThanOrEqual(r.stage.b + 1);
    for (const c of r.controls) {
      const overlap = r.bubble.l < c.r && r.bubble.r > c.l && r.bubble.t < c.b && r.bubble.b > c.t;
      expect(overlap, "the bubble is not on top of a control").toBe(false);
    }
    expect(r.width, "the line is not squeezed into a sliver at the edge").toBeGreaterThan(110);
    expect(errors).toEqual([]);
    await context.close();
  });
}
