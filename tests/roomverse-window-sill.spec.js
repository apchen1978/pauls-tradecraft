import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/";

// Paul 2027-01-02: Room 01 calmer, more generous and more Taipei. The small window became a full-height one onto a shallow balcony, so the old sill is gone;
// its cat and its postcard stand on the TV console now. Every number comes from the live scene.
for (const width of [1440, 390]) {
  test(`Room 01 opens onto a Taipei balcony, and the keepsakes stand on the console: ${width}`, async ({ page }) => {
    test.setTimeout(150000);
    const errors = []; page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(`${PAGE}?lang=zh&hint=0`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room?.propFit, null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const b = await page.evaluate(() => window.__room.balconyFit());
    expect(b.openingM[1], "the window reaches almost from floor to lintel").toBeGreaterThan(2.1);
    expect(b.railTopM, "a railing at a safe height").toBeGreaterThan(1);
    expect(b.railBehindWallMm, "the railing stands outside").toBeGreaterThan(300);
    expect(b.picturePastRailMm, "the street hangs beyond the railing").toBeGreaterThan(200);
    for (const mm of b.potSeatMm) expect(Math.abs(mm), "the pots stand on the balcony tiles").toBeLessThanOrEqual(6);
    expect(b.pictureCovers, "from every view the opening shows street, never the edge of the picture").toBe(true);
    expect(b.lampClearOfGlassMm, "the floor lamp stands beside the glass, not in front of its middle").toBeGreaterThan(450);
    await page.evaluate(() => [...document.querySelectorAll('[data-view="tv"]')].pop().click());
    await page.waitForTimeout(2500);
    const k = (await page.evaluate(() => window.__room.propFit())).keepsakes;
    expect(Math.abs(k.seatMm), "the cat and the block stand on the console").toBeLessThanOrEqual(1.5);
    expect(k.cardInBlockMm, "the card stands in its slot").toBeGreaterThan(0);
    expect(k.insideTop).toBe(true);
    expect(k.hits, "they touch nothing else on the console").toEqual([]);
    expect(errors).toEqual([]);
  });
}
