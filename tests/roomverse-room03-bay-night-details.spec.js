import { test, expect } from "@playwright/test";

for (const [lang, width, reducedMotion, label] of [
  ["zh", 1440, "no-preference", "灣區夜未眠"],
  ["en", 390, "reduce", "A Quiet Night In"],
]) {
  test("Bay Area Kitchen: " + lang + " film link and room details", async ({ page }, testInfo) => {
    test.setTimeout(180000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/prototype/roomverse-3d/kitchen/?mood=daylight&lang=" + lang);
    await expect(page.getByRole("link",{name:new RegExp(label)})).toHaveAttribute("href", "https://youtu.be/6fDyvGcvYfc");
    await page.waitForFunction(() => window.__room03?.bayNightDetails()?.steam, null, { timeout: 120000 });
    const state = () => page.evaluate(() => window.__room03.bayNightDetails());
    const initial = await state();
    expect(initial.cup[0]).toBe(-.255);
    expect(initial.cup[2]).toBe(.76);
    expect(initial.steam[1] - initial.cup[1]).toBeCloseTo(.093, 5);
    expect(initial.diningVisible).toBe(true);
    if (reducedMotion === "reduce") {
      expect(initial.updates).toBe(0);
      await page.evaluate(() => window.__room03.setMood("golden"));
      expect((await state()).leaf).toEqual(initial.leaf);
      expect((await state()).steamTime, "one still curl when the visitor prefers less motion").toBe(initial.steamTime);
      expect((await state()).updates).toBe(0);
    } else {
      await page.evaluate(() => {
        const room = window.__room03;
        room.setMood("golden");
        room.camera.position.set(-.38,.86,2.61);
        room.camera.lookAt(-1.05,.38,1.8);
        room.camera.updateMatrixWorld();
        room.render();
      });
      const before = await state();
      await page.waitForFunction(old => {
        const next = window.__room03.bayNightDetails();
        return next.updates > old.updates && next.leaf.some((value, i) => Math.abs(value - old.leaf[i]) > .0005);
      }, before);
      expect((await state()).reducedMotion).toBe(false);
      await page.waitForFunction(old => window.__room03.bayNightDetails().steamTime !== old, (await state()).steamTime); // the steam moves
      const golden = (await state()).steamStrength;
      await page.evaluate(() => window.__room03.setMood("movie"));
      expect((await state()).steamStrength, "steam shows less in the dark").toBeLessThan(golden);
      await page.evaluate(() => window.__room03.setMood("golden"));
      await page.locator("#stage canvas").screenshot({ path: testInfo.outputPath("lemon-tree.png") });
      await page.evaluate(() => {
        const room = window.__room03;
        room.camera.position.set(1.85,1.37,1.91);
        room.camera.lookAt(-.255,.80,.76);
        room.camera.updateMatrixWorld();
        room.render();
      });
      await page.locator("#stage canvas").screenshot({ path: testInfo.outputPath("blue-coffee.png") });
    }
    await page.evaluate(() => window.__room03.setMood("thanksgiving"));
    expect((await state()).diningVisible).toBe(false);
    expect(await page.evaluate(() => window.__room03.turkeySteamInfo().visible)).toBe(true);
    expect(errors).toEqual([]);
  });
}

for (const [lang, width] of [["zh", 1440], ["en", 390]]) {
  test("Room 03 opens directly on a full Thanksgiving table in November: " + lang, async ({page}, testInfo) => {
    await page.clock.setFixedTime(new Date("2026-11-20T12:00:00"));
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/prototype/roomverse-3d/kitchen/?lang=" + lang + "&from=home");
    await expect(page.locator("#bayCover, #enter")).toHaveCount(0);
    await expect(page.locator("#kitchenRoom")).toHaveCount(1);
    await expect(page.locator("#bayNightFilm")).toHaveAttribute("href","https://youtu.be/6fDyvGcvYfc");
    await expect(page.locator(".intro #bayNightFilm")).toBeVisible();
    await page.waitForFunction(() => window.__room03?.info().mood === "thanksgiving");
    await expect(page.locator("#stage canvas")).toBeInViewport({ ratio: .5 });
    await expect(page.locator('[data-mood="thanksgiving"]')).toHaveAttribute("aria-pressed","true");
    const first = await page.evaluate(() => {
      const room = window.__room03, { tableware, thanksgivingDecor } = room.info();
      return { roast: tableware.foodVariant, chairs: tableware.settings.length,
        festive: thanksgivingDecor.visible, steam: room.turkeySteamInfo().visible };
    });
    expect(first).toEqual({ roast:"turkey", chairs:4, festive:true, steam:true });
    await page.locator("#stage canvas").screenshot({ path: testInfo.outputPath("arrival-table.png") });
    await page.locator('[data-mood="daylight"]').click();
    await expect(page.locator('[data-mood="daylight"]')).toHaveAttribute("aria-pressed","true");
    expect(await page.evaluate(() => window.__room03.bayNightDetails().diningVisible)).toBe(true);
  });
}

test("Room 03 opens on the everyday dinner table outside November", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-30T12:00:00"));
  await page.goto("/prototype/roomverse-3d/kitchen/?lang=en");
  await page.waitForFunction(() => window.__room03?.info().mood === "dinner", null, { timeout: 60000 });
  await expect(page.locator('[data-mood="dinner"]')).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => window.__room03.info().tableware.foodVariant)).toBe("chicken");
});
