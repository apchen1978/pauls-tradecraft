import { test, expect } from "@playwright/test";

// Paul 2027-01-01: five things on the whiteboard, one weekend in six pages, one page per mood.
const PAGE = "/prototype/roomverse-3d/bedroom/";
const ORDER = ["focus", "golden", "night", "weekend", "sunday", "series"];
const TICKS = [1, 1, 3, 3, 4, 5];
async function enter(page, lang, width) {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(`${PAGE}?lang=${lang}`);
  await page.locator("#enter").click();
  await page.waitForFunction(() => window.__bedroom, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  return errors;
}
const state = (page) => page.evaluate(() => window.__bedroom.info().boardStory);
async function tap(page, name) {
  const spot = await page.evaluate((n) => window.__bedroom.inView([n])[n], name), box = await page.locator("#stage canvas").boundingBox();
  await page.mouse.click(box.x + ((spot.x + 1) / 2) * box.width, box.y + ((1 - spot.y) / 2) * box.height);
}

for (const [lang, width, last] of [["zh", 1440, "下週見"], ["en", 390, "see you next week"]]) {
  test(`the whiteboard tells one weekend in six pages: ${lang} ${width}`, async ({ page }) => {
    test.setTimeout(120000);
    const errors = await enter(page, lang, width), card = page.locator("#boardStory"), next = page.locator("[data-board-next]");
    await page.evaluate(() => window.__bedroom.lookTo("tv"));
    await tap(page, "whiteboard");
    await expect(card, "a tap on the board opens it").toBeVisible();
    await expect(page.locator('#viewRow button[data-look="board"]')).toHaveAttribute("aria-pressed", "true");
    for (const [i, mood] of ORDER.entries()) {
      await expect(page.locator("[data-board-title]")).toContainText(`${i + 1}/6`);
      await expect(page.locator(`#moodRow button[data-mood="${mood}"]`)).toHaveAttribute("aria-pressed", "true");
      await expect.poll(async () => { const s = await state(page); return [s.mood, s.ticks.length, s.sneakers.visible]; }).toEqual([mood, TICKS[i], mood !== "golden"]);
      const box = await next.boundingBox(), stage = await page.locator("#stage").boundingBox();
      expect(box.height, "a full tap target").toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.hasAttribute("data-board-next"), { x: box.x + box.width / 2, y: box.y + box.height / 2 }), `${mood}: nothing covers the button`).toBe(true);
      const whole = await card.boundingBox();
      expect(whole.x).toBeGreaterThanOrEqual(stage.x); expect(whole.x + whole.width).toBeLessThanOrEqual(stage.x + stage.width);
      const clear = await page.evaluate(() => { const r = __bedroom, c = r.camera; c.updateMatrixWorld(); const v = c.position.clone().set(-1.97, 1.6 - .42 + .12, -.6).project(c), s = document.querySelector("#stage").getBoundingClientRect(); return s.top + (1 - v.y) / 2 * s.height; });
      expect(whole.y, `${mood}: the card stays below the last line`).toBeGreaterThan(clear);
      if (i < ORDER.length - 1) await next.click();
    }
    await expect(page.locator("[data-board-line]")).toContainText(last);
    await expect.poll(async () => (await state(page)).lastLine).toBe(true);
    await page.locator("[data-board-close]").click();
    await expect(card).toBeHidden();
    await expect(page.locator('#viewRow button[data-look="tv"]'), "back where the visitor was").toHaveAttribute("aria-pressed", "true");
    expect(errors).toEqual([]);
  });
}

test("the door mat, the desk note and the phone follow the same weekend", async ({ page }) => {
  await enter(page, "zh", 1440);
  const line = () => page.evaluate(() => window.__bedroom.propStory().text);
  await page.evaluate(async () => { await window.__bedroom.setMood("golden"); await window.__bedroom.lookTo("tv"); });
  await tap(page, "door-mat"); await expect.poll(line).toContain("門墊空著");
  await page.evaluate(() => window.__bedroom.setMood("night"));
  await tap(page, "door-mat"); await expect.poll(line).toContain("球鞋回來了");
  await page.evaluate(async () => { await window.__bedroom.setMood("sunday"); await window.__bedroom.lookTo("bed"); });
  await tap(page, "bedside-phone"); await expect.poll(line).toContain("我吃飽了");
  await page.evaluate(async () => { await window.__bedroom.setMood("series"); await window.__bedroom.lookTo("work"); });
  await tap(page, "desk-note"); await expect.poll(line).toContain("下週的第一行");
});
