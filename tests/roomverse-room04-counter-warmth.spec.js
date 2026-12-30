import { expect, test } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

const expectedWarmth = { morning: .035, noon: .035, golden: .035, rain: .0775, closing: .12, series: .086 };

for (const [width, lang] of [[1440, "zh"], [390, "en"]]) {
  test(`Room 04 reflected counter warmth follows every mood without shader errors (${width}, ${lang})`, async ({ page }) => {
    test.setTimeout(240000);
    const errors = [], missing = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400 && response.url().includes("/roomverse-3d/")) missing.push(response.url());
    });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/prototype/roomverse-3d/cafe/?lang=${lang}&hint=0`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room04 && window.__room04.firstLookReady(), null, { timeout: 120000 });
    await page.waitForFunction((vertices) => window.__room04.info().vertices === vertices, LEDGER.scene.vertices, { timeout: 120000 });
    const initial = await page.evaluate(() => {
      const { vertices, meshes } = window.__room04.info();
      window.__room04.setView("entry", true);
      return { vertices, meshes, canvas: document.querySelector("#stage canvas") !== null };
    });
    expect(initial).toEqual({ ...LEDGER.scene, canvas: true });
    for (const mood of Object.keys(expectedWarmth)) {
      await page.locator(`#moods button[data-mood="${mood}"]`).click();
      await expect(page.locator(`#moods button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
      const state = await page.evaluate(() => {
        window.__room04.render();
        return { mood: window.__room04.info().mood, strength: window.__room04.counterRimWarmth(), stats: window.__room04.stats() };
      });
      expect(state.mood).toBe(mood);
      expect(state.strength).toBeCloseTo(expectedWarmth[mood], 6);
      expect(state.stats.calls).toBeGreaterThan(0);
    }
    for (const key of ["walnut", "pale", "grey", "honey"]) {
      await page.evaluate((look) => { window.__room04.setLook("counter", look); window.__room04.render(); }, key);
      expect(await page.evaluate(() => window.__room04.look().counter)).toBe(key);
    }
    expect(await page.evaluate(() => window.__room04.physicsAudit().filter(({ ok }) => !ok))).toEqual([]);
    expect(missing).toEqual([]);
    expect(errors).toEqual([]);
  });
}
