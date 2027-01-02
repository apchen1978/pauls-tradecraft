import { expect, test } from "@playwright/test";

for (const [room, hook, mood, links, last] of [
  ["bedroom", "__bedroom", "series", ["YOCgv1o3kgk"], "short-arrival-v1.webp"],
  ["kitchen", "__room03", "movie", ["nRkOG8jQypA"], "violet-ferry-end-v1.webp"],
  ["cafe", "__room04", "series", ["YAJyhePzBUk", "4dkKkDzPqUQ"], "short-train-v1.webp"],
]) {
  test(`${room}: the short is optional, localized and reduced motion loads only the still`, async ({ page }) => {
    test.setTimeout(120000);
    const media = [], errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => {
      if (/\/(short-.*\.webp|violet-ferry.*\.(webp|mp4))$/.test(r.url())) media.push(r.url().split("/").pop());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/prototype/roomverse-3d/${room}/?lang=zh&from=home`);
    if (room !== "kitchen") await page.locator("#enter").click();
    await page.waitForFunction(h => Boolean(window[h]), hook);
    const bar = page.locator("#tvShort"), play = page.locator("#tvShortPlay");
    await expect(bar).toBeHidden();
    await page.locator(`button[data-mood="${mood}"]:visible`).first().click();
    await expect(play).toHaveText("看劇照");
    expect(media).toEqual([]);
    await play.click();
    await expect(bar).toHaveAttribute("data-phase", "end");
    expect(media).toEqual([last]);
    expect(await bar.locator("a").evaluateAll(anchors => anchors.map(a => a.href))).toEqual(links.map(id => "https://youtu.be/" + id));
    await page.locator("#lang").click();
    await expect(play).toHaveText("Close");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await play.click();
    await expect(bar).toHaveAttribute("data-phase", "idle");
    await page.locator('button[data-mood="golden"]:visible').first().click();
    await expect(bar).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("Bay Area: the silent ferry finishes once and closes without changing the room's movie still", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/prototype/roomverse-3d/kitchen/?lang=en&mood=movie");
  await page.waitForFunction(() => window.__room03?.info().screenContent.ready);
  const bar = page.locator("#tvShort");
  await page.locator("#tvShortPlay").click();
  await expect(bar).toHaveAttribute("data-phase", "playing", { timeout: 15000 });
  await expect(bar).toHaveAttribute("data-phase", "end", { timeout: 30000 });
  await page.locator("#tvShortPlay").click();
  await expect(bar).toHaveAttribute("data-phase", "idle");
  expect(await page.evaluate(() => window.__room03.info().screenContent.asset)).toBe("screen-movie-city-night-v1");
});
