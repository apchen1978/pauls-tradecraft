import { test, expect } from "@playwright/test";

// Paul 2027-01-01: the notes on the plant pot, seven notes between two people who keep missing each other, one per mood.
const PAGE = "/prototype/roomverse-3d/";
const ORDER = ["chic", "golden", "rain", "tech", "family", "slow", "tv"];
for (const [lang, width, first, last] of [["zh", 1440, "便條 1/3：「出門前，記得澆花。」", "我就在沙發上"], ["en", 390, "Note 1/3: “Water the plant", "I'm on the sofa"]]) {
  test(`the notes on the pot read from the first to the last: ${lang} ${width}`, async ({ page }) => {
    test.setTimeout(150000);
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(`${PAGE}?lang=${lang}&hint=0&mood=chic`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room?.plantNoteInfo, null, { timeout: 100000 });
    await page.waitForTimeout(2000);
    const view = page.locator(".camera-note:visible, [data-view=note]:visible");
    if (!(await view.count())) await page.locator("#panelToggle").click(); // on a desktop the view buttons live in the Restyle panel
    const before = await page.evaluate(() => [...window.__room.cam(), window.__room.fov()]);
    await page.locator(".camera-note:visible, [data-view=note]:visible").first().click();
    const card = page.locator("#noteStory"), next = page.locator("[data-note-next]");
    await expect(card).toBeVisible();
    await expect(page.locator("[data-note-line]")).toContainText(first);
    for (const [i, mood] of ORDER.entries()) {
      await expect(page.locator("[data-note-title]")).toContainText(`${i + 1}/7`);
      await expect.poll(() => page.evaluate(() => window.__room.plantNoteInfo().mood)).toBe(mood);
      const box = await next.boundingBox(), whole = await card.boundingBox(), stage = await page.locator("#stage").boundingBox();
      expect(box.height, "a full tap target").toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.hasAttribute("data-note-next"), { x: box.x + box.width / 2, y: box.y + box.height / 2 }), `${mood}: nothing covers the button`).toBe(true);
      const note = await page.evaluate(() => window.__room.plantNoteInfo());
      expect(note.screen[0]).toBeGreaterThan(stage.x + 20);
      expect(note.screen[1], `${mood}: the note stays above its card`).toBeLessThan(whole.y - 8);
      if (i < ORDER.length - 1) await next.click();
    }
    await expect(page.locator("[data-note-line]")).toContainText(last);
    await page.locator("[data-note-close]").click();
    await expect(card).toBeHidden();
    expect((await page.evaluate(() => window.__room.plantNoteInfo())).open).toBe(false);
    const after = await page.evaluate(() => [...window.__room.cam(), window.__room.fov()]);
    after.forEach((value, i) => expect(value, "the camera is back where it stood before the notes").toBeCloseTo(before[i], 2));
    expect(errors).toEqual([]);
  });
}
