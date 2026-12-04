import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/bedroom/";

// 2026-12-04: on a phone the record-player hint line sat on top of the Full screen button, and the robot's mood line, spoken by a robot that is behind the camera
// in the bed look, was pinned to a mirrored lower corner. The hint now lifts above the button, and an off-picture speaker speaks from the lower middle.
for (const [label, viewport, mobile] of [["desktop 1440", { width: 1440, height: 900 }, false], ["phone 390", { width: 390, height: 844 }, true]]) {
  test(`Room 02 hint and robot bubble stay off the Full screen button (${label})`, async ({ browser }) => {
    test.setTimeout(150000);
    const context = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage();
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${PAGE}?lang=en&hint=0`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__bedroom?.sayMood, null, { timeout: 90000 });
    const rects = () => page.evaluate(() => {
      const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
      const enter = document.getElementById("immersiveEnter");
      return { stage: box(document.getElementById("stage")), story: box(document.getElementById("propStory")), bubble: box(document.getElementById("robotBubble")), enter: enter && !enter.hidden && enter.offsetParent ? box(enter) : null };
    });
    const overlap = (a, b) => !!b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

    // the record-player hint line appears a few seconds after the room opens
    await page.waitForFunction(() => { const e = document.getElementById("propStory"); return e && e.style.opacity === "1" && e.textContent.length > 5; }, null, { timeout: 60000 });
    let r = await rects();
    expect(overlap(r.story, r.enter), "the hint line is not on top of the Full screen button").toBe(false);

    // the bed look: the robot is behind the camera, its mood line must stay in the picture and off the button
    await page.evaluate(() => window.__bedroom.lookTo("bed"));
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.__bedroom.sayMood("golden"));
    await page.waitForTimeout(400);
    r = await rects();
    expect(r.bubble.l).toBeGreaterThanOrEqual(r.stage.l);
    expect(r.bubble.r).toBeLessThanOrEqual(r.stage.r + 1);
    expect(r.bubble.t).toBeGreaterThanOrEqual(r.stage.t);
    expect(r.bubble.b).toBeLessThanOrEqual(r.stage.b + 1);
    expect(overlap(r.bubble, r.enter), "the bubble is not on top of the Full screen button").toBe(false);
    expect(errors).toEqual([]);
    await context.close();
  });
}
