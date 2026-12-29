import { test, expect } from "@playwright/test";
import { CAPS } from "./helpers/room01-ledger.js";

const ROOM = "/prototype/roomverse-3d/?from=home&lang=zh&mood=golden&wall=botanical&rug=stripe&curtain=linen&print=alishan-forest-train&floor=oak&view=tv";

for (const width of [1440, 390]) {
  test(`Room01 entry banquette pillows rest on the upholstery and lean against its back at ${width}px`, async ({ page }) => {
    test.setTimeout(180000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ROOM);
    if (await page.locator("#enter").isVisible()) await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room?.entryBanquetteFit, null, { timeout: 120000 });
    const fit = await page.evaluate(() => window.__room.entryBanquetteFit());
    expect(fit).toHaveLength(3);
    for (const [index, p] of fit.entries()) {
      expect(p.vertices, `pillow ${index} remains within its original 273 vertices`).toBeLessThanOrEqual(273);
      expect(p.seatGapMm, "supported by seat, neither floating nor buried").toBeGreaterThanOrEqual(-5);
      expect(p.seatGapMm).toBeLessThanOrEqual(1);
      expect(p.backGapMm, "gentle contact with the actual backrest").toBeGreaterThanOrEqual(-5);
      expect(p.backGapMm).toBeLessThanOrEqual(2);
      // At least half the 26 hem samples must bear within 3 mm, spanning half the narrowest pillow.
      expect(p.resting, "distributed contact across the two sewn faces").toBeGreaterThanOrEqual(13);
      expect(p.spanMm, "no balancing on just one corner").toBeGreaterThanOrEqual(150);
    }
    const basket = await page.evaluate(() => window.__room.entryBasketFit());
    expect(Math.abs(basket.footMm)).toBeLessThan(.1);
    expect(basket.tileClearanceMm).toBeGreaterThan(10);
    expect(basket.rollGapsMm).toHaveLength(2);
    for (const gap of basket.rollGapsMm) expect(Math.abs(gap)).toBeLessThan(.1);
    const geometry = await page.evaluate(() => window.__room.geometryMetrics());
    expect(geometry.vertices).toBeLessThanOrEqual(CAPS.vertices);
    expect(geometry.meshes).toBeLessThanOrEqual(CAPS.meshes);
    await page.evaluate(() => window.__room.qaLook([.4, 1.12, -.46], [2.275, .51, -.46], 47));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}
