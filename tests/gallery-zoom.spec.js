import { expect, test } from "@playwright/test";

const width = async (page) => page.locator("#zoom-image").evaluate((node) => Math.round(node.getBoundingClientRect().width));
const scrollable = async (page) => page.locator("#zoom-stage").evaluate((node) => ({ x: node.scrollWidth > node.clientWidth + 1, y: node.scrollHeight > node.clientHeight + 1 }));

for (const lang of ["zh", "en"]) {
  for (const viewport of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
    test(`Gallery zoom ${lang} ${viewport.w}px: an opened painting can be enlarged, panned and put back`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.w, height: viewport.h });
      await page.goto(`/gallery/?lang=${lang}`, { waitUntil: "networkidle" });
      await page.locator(".art-button").first().click();
      await expect(page.locator("#viewer")).toHaveAttribute("open", "");
      const title = await page.locator("#viewer-title").innerText();

      // the enlarge control sits on the painting, and the layer starts hidden
      await expect(page.locator("#zoom")).toBeHidden();
      await expect(page.locator("#zoom-open")).toBeVisible();
      await page.locator("#zoom-open").click();
      await expect(page.locator("#zoom")).toBeVisible();
      await expect.poll(() => page.locator("#zoom-image").evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);

      // Keyboard users can pan the focused stage without tabbing behind the zoom layer.
      await expect(page.locator("#zoom-close")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator("#zoom-stage")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator(".zoom-bar button:enabled").first()).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(page.locator("#zoom-stage")).toBeFocused();

      // fits the screen first, nothing to pan yet
      const fit = await width(page);
      expect(fit).toBeLessThanOrEqual(viewport.w);
      expect((await scrollable(page)).x).toBe(false);
      await expect(page.locator("#zoom-out")).toBeDisabled();
      await expect(page.locator("#zoom-fit")).toBeDisabled();

      // zoom in with the buttons: wider, and now it can be panned
      await page.locator("#zoom-in").click();
      await page.locator("#zoom-in").click();
      const zoomed = await width(page);
      expect(zoomed).toBeGreaterThan(fit * 2);
      expect((await scrollable(page)).x || (await scrollable(page)).y).toBe(true);

      // panning moves the picture
      await page.locator("#zoom-stage").evaluate((node) => { node.scrollLeft = 40; });
      expect(await page.locator("#zoom-stage").evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);

      // fit puts it back
      await page.locator("#zoom-fit").click();
      expect(await width(page)).toBeLessThanOrEqual(fit + 1);

      // a click on the picture zooms in, another click zooms out
      await page.locator("#zoom-image").click();
      expect(await width(page)).toBeGreaterThan(fit * 2);
      await page.locator("#zoom-image").click();
      expect(await width(page)).toBeLessThanOrEqual(fit + 1);

      // keys: plus zooms, zero fits; arrows do not change the painting while zoomed
      await page.locator("#zoom-stage").focus();
      await page.keyboard.press("+");
      expect(await width(page)).toBeGreaterThan(fit);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("0");
      expect(await width(page)).toBeLessThanOrEqual(fit + 1);

      // Escape closes only the enlarge layer; the viewer stays on the same painting; a second Escape closes the viewer
      await page.keyboard.press("Escape");
      await expect(page.locator("#zoom")).toBeHidden();
      await expect(page.locator("#viewer")).toHaveAttribute("open", "");
      expect(await page.locator("#viewer-title").innerText()).toBe(title);
      await expect(page.locator("#zoom-open")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(page.locator("#viewer")).not.toHaveAttribute("open", "");

      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}

test("Gallery zoom: two fingers pinch the picture, and the layer is closed when the viewer closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gallery/?lang=en", { waitUntil: "networkidle" });
  await page.locator(".art-button").first().click();
  await page.locator("#viewer-image").click();
  await expect(page.locator("#zoom")).toBeVisible();
  await expect.poll(() => page.locator("#zoom-image").evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);
  const fit = await width(page);
  // synthetic two-finger pinch: fingers move apart
  await page.locator("#zoom-stage").evaluate((node) => {
    const send = (type, id, x, y) => node.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true, isPrimary: id === 1 }));
    send("pointerdown", 1, 150, 400);
    send("pointerdown", 2, 240, 400);
    send("pointermove", 1, 100, 400);
    send("pointermove", 2, 290, 400);
    send("pointerup", 1, 100, 400);
    send("pointerup", 2, 290, 400);
  });
  expect(await width(page)).toBeGreaterThan(fit * 1.5);
  // closing the viewer with the layer open leaves nothing behind
  await page.locator("#viewer").evaluate((dialog) => dialog.close());
  await expect(page.locator("#zoom")).toBeHidden();
});

test("Gallery zoom: the zoom stops before a painting turns soft (3x at most, less for small files and sharp screens)", async ({ browser }) => {
  // a big file on a normal screen: reaches the 3x ceiling at most
  const normal = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await normal.goto("/gallery/?lang=en", { waitUntil: "networkidle" });
  await normal.locator(".art-button").first().click();
  await normal.locator("#zoom-open").click();
  await expect.poll(() => normal.locator("#zoom-image").evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);
  const fit = await width(normal);
  for (let i = 0; i < 8 && !(await normal.locator("#zoom-in").isDisabled()); i++) await normal.locator("#zoom-in").click();
  await expect(normal.locator("#zoom-in")).toBeDisabled();
  const top = await width(normal);
  expect(top / fit).toBeLessThanOrEqual(3.02);
  expect(top / fit).toBeGreaterThanOrEqual(1.5);
  await normal.close();

  // a small file on a phone with a sharp screen (3 device pixels per pixel): stops earlier
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const phone = await context.newPage();
  await phone.goto("/gallery/?lang=en", { waitUntil: "networkidle" });
  const small = await phone.evaluate(async () => {
    const pieces = (await import("/gallery/pieces.js")).PIECES;
    const piece = pieces.reduce((least, next) => (next.width < least.width ? next : least));
    return { id: piece.id, title: piece.title.en, width: piece.width, city: piece.city?.en };
  });
  if (small.city) await phone.locator("#city-picker").getByRole("button", {name:small.city, exact:true}).click();
  await phone.locator(".painting", { has: phone.locator(`[aria-label*="${small.title}"]`) }).locator(".art-button").click();
  await phone.locator("#zoom-open").click();
  await expect.poll(() => phone.locator("#zoom-image").evaluate((im) => im.complete && im.naturalWidth > 0)).toBe(true);
  const smallFit = await width(phone);
  for (let i = 0; i < 8 && !(await phone.locator("#zoom-in").isDisabled()); i++) await phone.locator("#zoom-in").click();
  const smallTop = await width(phone);
  expect(smallTop / smallFit).toBeLessThan(2.2);
  expect(smallTop / smallFit).toBeGreaterThanOrEqual(1.45);
  await context.close();
});
