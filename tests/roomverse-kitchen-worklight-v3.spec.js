import { test, expect } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/kitchen/";
const ORIGINAL = Math.PI / 3.5;
const WIDE = Math.PI / 2.8;
const moods = [
  ["daylight", WIDE, 0.70],
  ["night", WIDE, 2.43],
  ["golden", ORIGINAL, 0.42],
  ["night", WIDE, 2.43],
  ["movie", ORIGINAL, 1.3],
  ["daylight", WIDE, 0.70],
  ["dinner", ORIGINAL, 1.3],
  ["night", WIDE, 2.43],
  ["sunday", ORIGINAL, 0.3],
  ["daylight", WIDE, 0.70],
  ["thanksgiving", ORIGINAL, 1.2],
  ["golden", ORIGINAL, 0.42]
];

for (const [lang, width] of [["zh", 1440], ["en", 1440], ["zh", 390], ["en", 390]]) {
  test("Room 03 task beam follows actual mood switches without changing light count: " + lang + " " + width, async ({ page }) => {
    test.setTimeout(180000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(PAGE + "?lang=" + lang + "&mood=night");
    await page.waitForFunction(() => window.__room03?.info().yardLoaded &&
      window.__room03.info().wallArtLoaded && window.__room03.info().drawCallsLastFrame > 0, null, { timeout: 120000 });
    const read = () => page.evaluate(() => {
      const { mood, lightMetrics } = window.__room03.info();
      return { mood, ...lightMetrics };
    });
    const initial = await read();
    expect(initial.mood).toBe("night");
    expect(initial.underAngle).toBeCloseTo(WIDE, 9);
    expect(initial.under).toBeCloseTo(2.43, 9);
    for (const [index, [mood, angle, intensity]] of moods.entries()) {
      if (index < 3) {
        const button = page.locator('#moods button[data-mood="' + mood + '"]');
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
      } else {
        // Real controller calls exercise every other mood and repeat transitions.
        await page.evaluate(name => window.__room03.setMood(name), mood);
      }
      const state = await read();
      expect(state.mood).toBe(mood);
      expect(state.underAngle, mood + " actual spotlight half-angle").toBeCloseTo(angle, 9);
      expect(state.under, mood + " actual spotlight intensity").toBeCloseTo(intensity, 9);
      // Existing Thanksgiving mode adds four seasonal candle lights; other moods restore the base count.
      expect(state.lightCount, mood + " preserves the existing seasonal light budget").toBe(initial.lightCount + (mood === "thanksgiving" ? 4 : 0));
    }
    expect(errors).toEqual([]);
  });
}