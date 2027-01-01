import { expect, test } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

for (const [width, lang] of [[1440, "zh"], [390, "en"]]) {
  test(`Room 04 espresso outer shell alone is tinted; original clock and steel stay white (${width}, ${lang})`, async ({ page }) => {
    test.setTimeout(240000);
    const errors = [], missing = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", (response) => { if (response.status() >= 400 && response.url().includes("/roomverse-3d/")) missing.push(response.url()); });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/prototype/roomverse-3d/cafe/?lang=${lang}&hint=0`);
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room04 && window.__room04.firstLookReady(), null, { timeout: 120000 });
    await page.waitForFunction((vertices) => window.__room04.info().vertices === vertices, LEDGER.scene.vertices, { timeout: 120000 });
    const initial = await page.evaluate(() => {
      const { vertices, meshes } = window.__room04.info();
      return { vertices, meshes, audit: window.__room04.espressoShellTintInfo() };
    });
    expect({ vertices: initial.vertices, meshes: initial.meshes }).toEqual(LEDGER.scene);
    expect(initial.audit).toMatchObject({ roughness: .35, bump: .008, metalness: .85 });
    expect(initial.audit.tint).toBeCloseTo(.787412, 5);
    expect(initial.audit.batches).toHaveLength(2);
    const machine = initial.audit.batches.find((batch) => batch.name === "polish-steel");
    const clock = initial.audit.batches.find((batch) => batch.name !== "polish-steel");
    expect(machine).toMatchObject({ vertices: 11005, colorVertices: 11005, white: 9721, shell: 1284, invalid: 0, outside: 0 });
    expect(clock).toMatchObject({ vertices: 340, colorVertices: 340, white: 340, shell: 0, invalid: 0, outside: 0 });
    for (const [mood, warmth] of [["rain", .0775], ["golden", .035], ["closing", .12]]) {
      await page.locator(`#moods button[data-mood="${mood}"]`).click();
      await expect(page.locator(`#moods button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
      const state = await page.evaluate(() => { window.__room04.render(); return { audit: window.__room04.espressoShellTintInfo(), warmth: window.__room04.counterRimWarmth() }; });
      expect(state.audit).toEqual(initial.audit);
      expect(state.warmth).toBeCloseTo(warmth, 6);
    }
    expect(await page.evaluate(() => window.__room04.physicsAudit().filter(({ ok }) => !ok))).toEqual([]);
    expect(errors).toEqual([]);
    expect(missing).toEqual([]);
  });
}
