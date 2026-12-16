import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const QA = process.env.ROOMVERSE_QA_DIR || null;

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`entry poster has no size advisory in Chinese or English at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/prototype/roomverse-3d/?lang=zh");

    const poster = page.locator("#poster");
    const enter = page.locator("#enter");
    await expect(poster).toBeVisible();
    await expect(enter).toBeVisible();
    await expect(enter).toHaveText("進來客廳坐坐");
    await expect(page.locator("#size")).toHaveCount(0);
    await expect(poster).not.toContainText(/1\.3\s*MB|建議用電腦|computer or tablet/i);
    const zhBox = await enter.boundingBox();
    expect(zhBox).not.toBeNull();

    if (QA) {
      await mkdir(QA, { recursive: true });
      await poster.screenshot({ path: `${QA}/entry-size-copy-${width}-zh.png` });
    }

    await page.locator("#lang").click();
    await expect(enter).toHaveText("Come sit in the living room");
    await expect(page.locator("#size")).toHaveCount(0);
    await expect(poster).not.toContainText(/1\.3\s*MB|建議用電腦|computer or tablet/i);
    const enBox = await enter.boundingBox();
    expect(enBox).not.toBeNull();
    expect(Math.abs((zhBox.x + zhBox.width / 2) - (enBox.x + enBox.width / 2))).toBeLessThanOrEqual(1);

    if (QA) await poster.screenshot({ path: `${QA}/entry-size-copy-${width}-en.png` });
  });
}

test("Taipei cover opens its painting and preserves language", async ({ page }) => {
  for (const [lang, width] of [["zh", 390], ["en", 1440]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/prototype/roomverse-3d/?lang=" + lang);
    const sign = page.locator(".house-sign");
    await expect(sign).toBeVisible();
    await expect(sign).toHaveJSProperty("complete", true);
    expect(await sign.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    const plaque = await sign.boundingBox();
    const poster = await page.locator("#poster").boundingBox();
    expect(plaque.x + plaque.width).toBeLessThan(poster.x + poster.width);
    if (width > 768) {
      // Right wall starts at x=1545 in the 1815px panorama. Keep clear of the corner.
      expect(plaque.x).toBeGreaterThan(poster.x + .852 * poster.width);
      expect(plaque.y).toBeGreaterThan(poster.y + .06 * poster.width);
      expect(plaque.y + plaque.height).toBeLessThan(poster.y + .20 * poster.width);
    } else {
      // The portrait keeps the plaque between the molding and the top of the print.
      expect(Math.abs(plaque.x + plaque.width / 2 - (poster.x + .80 * poster.width))).toBeLessThan(1);
      const inset = plaque.height * .13;
      expect(plaque.y + inset).toBeGreaterThan(poster.y + .11 * poster.width);
      expect(plaque.y + plaque.height - inset).toBeLessThan(poster.y + .282 * poster.width);
    }
    await page.locator("#roomPainting").click();
    await expect(page).toHaveURL(new RegExp("gallery/\\?lang=" + lang + "#room01-taipei-xiangshan$"));
    await expect(page.locator("#viewer")).toBeVisible();
    await expect(page.locator("#viewer-title")).toHaveText(lang === "en" ? "Taipei from Xiangshan" : "象山・台北夜色");
    await page.keyboard.press("Escape");
    await expect(page.locator("#viewer")).toBeHidden();
    await expect.poll(() => new URL(page.url()).hash).toBe("");
  }
});
